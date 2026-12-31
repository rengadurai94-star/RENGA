// Converts source renders to the two WebP sizes the site serves.
// usage: node tools/optimise-images.mjs <folder-of-png>
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const from = process.argv[2]
await Promise.all(
  readdirSync(from).filter((f) => f.endsWith('.png')).map(async (file) => {
    const name = file.replace('.png', '')
    const source = sharp(join(from, file)).removeAlpha()
    await source.clone().webp({ quality: 80, effort: 6 }).toFile(`src/assets/${name}.webp`)
    await source.clone().resize({ width: 800 }).webp({ quality: 74, effort: 6 }).toFile(`src/assets/${name}-800.webp`)
  }),
)
