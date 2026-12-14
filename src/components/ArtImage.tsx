import { getImageProps } from "next/image";
import type { Img } from "@/content/site";

type Props = {
  image: Img;
  sizes?: string;
  /** Load eagerly with high priority (hero only). */
  eager?: boolean;
  quality?: 75 | 82;
  className?: string;
  /** Purely decorative use (empty alt). */
  decorative?: boolean;
};

/**
 * Responsive, art-directed photograph. Serves the portrait render (if provided)
 * to portrait-shaped viewports (phones, upright tablets) and the landscape
 * render everywhere else, both through next/image's optimizer. Always fills
 * its positioned parent (object-fit: cover).
 */
export default function ArtImage({
  image,
  sizes = "100vw",
  eager = false,
  quality = 82,
  className = "",
  decorative = false,
}: Props) {
  const common = {
    alt: decorative ? "" : image.alt,
    sizes,
    quality,
    loading: eager ? ("eager" as const) : ("lazy" as const),
    ...(eager ? { fetchPriority: "high" as const } : {}),
  };
  const {
    props: { srcSet, ...rest },
  } = getImageProps({ ...common, src: image.src, width: image.width, height: image.height });
  // With unoptimized images (static preview build) there is no srcSet: fall back to the file itself.
  const desktop = srcSet ?? rest.src;
  const mobileProps = image.mobile
    ? getImageProps({ ...common, src: image.mobile.src, width: image.mobile.width, height: image.mobile.height }).props
    : undefined;
  const mobileSet = mobileProps && (mobileProps.srcSet ?? mobileProps.src);

  return (
    <picture>
      {mobileSet && <source media="(max-aspect-ratio: 4/5)" srcSet={mobileSet} sizes={sizes} />}
      <source srcSet={desktop} sizes={sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img
        {...rest}
        className={`media-fill ${className}`}
        style={{ objectPosition: image.focus ?? "50% 50%", backgroundColor: image.tone }}
      />
    </picture>
  );
}
