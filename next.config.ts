import type { NextConfig } from "next";

/**
 * STATIC_PREVIEW=1 builds a self-contained static copy of the site (see
 * scripts/build-static-preview.mjs) for hosting as a prototype link: no server,
 * so no image optimizer and no /api/enquiry route.
 */
const preview = process.env.STATIC_PREVIEW === "1";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 82],
    deviceSizes: [640, 828, 1080, 1280, 1600, 1920],
    ...(preview ? { unoptimized: true } : {}),
  },
  env: { NEXT_PUBLIC_STATIC_PREVIEW: preview ? "1" : "" },
  ...(preview
    ? {
        output: "export",
        distDir: ".next-preview",
        // Only .tsx route files: leaves out the POST-only api/enquiry/route.ts.
        pageExtensions: ["tsx"],
      }
    : {}),
};

export default nextConfig;
