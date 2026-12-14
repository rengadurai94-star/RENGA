#!/usr/bin/env node
/**
 * Builds a self-contained static copy of the site for a prototype link
 * (any static host, served from any sub-path): `node scripts/build-static-preview.mjs`
 *
 * - Static export (STATIC_PREVIEW=1, see next.config.ts) into .next-preview/
 * - Rewrites root-absolute /_next/ and /images/ references to relative ones
 * - Fills any image that has not been rendered yet with its nearest stand-in
 *   so the prototype never shows a broken frame
 *
 * The enquiry form validates in this build but does not send (there is no server).
 */
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, extname } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = join(root, ".next-preview");

rmSync(out, { recursive: true, force: true });
const build = spawnSync("npx", ["next", "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, STATIC_PREVIEW: "1" },
});
if (build.status !== 0) process.exit(build.status ?? 1);

// Not needed for a single-page prototype (404 pages, client-navigation payloads, template favicon).
for (const f of readdirSync(out)) {
  if (f.endsWith(".txt") || ["404.html", "_not-found.html", "_not-found", "favicon.ico"].includes(f)) {
    rmSync(join(out, f), { recursive: true, force: true });
  }
}
// Some hosts reserve top-level names that start with "_": nest the build assets one level
// down. The /_next/ segment stays in every URL, which Next's runtime relies on.
const ASSET_DIR = "assets";
mkdirSync(join(out, ASSET_DIR));
renameSync(join(out, "_next"), join(out, ASSET_DIR, "_next"));

// 1. relative asset paths, so the copy works from any sub-path
//    - every /_next/static/ (now under assets/) and /images/ URL (HTML, embedded payload, JS, CSS)
//    - Turbopack's chunk base, which must match the <script src> values it identifies chunks by
//    Next's own "/_next/" prefix check is left alone (it never contains "/static/").
const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const RUNTIME_BASE = 'let t="/_next/",r=function(){if(null!=self.TURBOPACK_ASSET_SUFFIX)';
let rewritten = 0;
let runtimeBase = 0;
for (const file of walk(out)) {
  if (![".html", ".js", ".txt", ".css"].includes(extname(file))) continue;
  const src = readFileSync(file, "utf8");
  let next = src
    .replace(/(["'(,\s])\/_next\/static\//g, `$1./${ASSET_DIR}/_next/static/`)
    .replace(/(["'(,\s])\/images\//g, "$1./images/");
  if (next.includes(RUNTIME_BASE)) {
    next = next.replace(RUNTIME_BASE, RUNTIME_BASE.replace('"/_next/"', `"./${ASSET_DIR}/_next/"`));
    runtimeBase++;
  }
  if (next !== src) {
    writeFileSync(file, next);
    rewritten++;
  }
}
if (runtimeBase !== 1) {
  console.error(`Turbopack runtime base found ${runtimeBase} times (expected 1): Next's output changed, update this script.`);
  process.exit(1);
}

// 2. stand-ins for images that have not been rendered yet
const images = join(out, "images");
const standIn = {
  "project-01": "living",
  "project-02": "dining",
  "project-03": "kitchen",
  "project-04": "suite",
  "project-05": "hero",
  "project-06": "bath",
};
const html = readFileSync(join(out, "index.html"), "utf8");
const referenced = new Set([...html.matchAll(/images\/([a-z0-9-]+)\.jpg/g)].map((m) => m[1]));
const filled = [];
for (const name of referenced) {
  const target = join(images, `${name}.jpg`);
  if (existsSync(target)) continue;
  const base = standIn[name] ?? name.replace(/-mobile$/, "");
  const from = join(images, `${base}.jpg`);
  if (existsSync(from)) {
    copyFileSync(from, target);
    filled.push(`${name} <- ${base}`);
  } else {
    console.warn(`missing image with no stand-in: ${name}`);
  }
}

console.log(`\nstatic preview ready in .next-preview/ (${rewritten} files made relative)`);
if (filled.length) console.log(`stand-ins: ${filled.join(", ")}`);
