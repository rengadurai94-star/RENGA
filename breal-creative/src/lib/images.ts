/** Responsive image registry. Files are produced by tools/optimise-images.mjs. */
const files = import.meta.glob<string>('../assets/*.webp', { eager: true, import: 'default', query: '?url' })

const SIZES = {
  studio: [1800, 1125],
  umbrellas: [1600, 1200],
  silk: [1200, 1500],
  billboard: [1920, 1080],
  identity: [1280, 1600],
  phones: [1280, 1600],
  lens: [1920, 1200],
  bottle: [1280, 1600],
  cinema: [2100, 900],
  arrows: [1400, 1400],
  browser: [1800, 1200],
} as const

export type ImageName = keyof typeof SIZES

export function image(name: ImageName) {
  const [width, height] = SIZES[name]
  const small = files[`../assets/${name}-800.webp`]
  const large = files[`../assets/${name}.webp`]
  return { src: large, srcSet: `${small} 800w, ${large} ${width}w`, small, width, height }
}
