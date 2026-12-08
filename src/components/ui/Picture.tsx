import type { CSSProperties } from 'react';
import { IMAGES, bestUrl, srcSet, type ImageKey } from '../../data/images';
import { cn } from '../../utils/cn';

interface PictureProps {
  image: ImageKey;
  alt: string;
  /** Responsive sizes hint, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Above-the-fold LCP image: eager + high fetch priority. */
  priority?: boolean;
  /** Fill the parent box (object-cover). Parent must establish the size. */
  fill?: boolean;
  /** Force an aspect ratio (otherwise the intrinsic ratio is used). */
  ratio?: string;
  style?: CSSProperties;
}

/**
 * Responsive WebP image with explicit dimensions and a dominant-colour placeholder,
 * so it never shifts layout (CLS) and never flashes blank.
 */
export function Picture({ image, alt, sizes, className, imgClassName, priority, fill, ratio, style }: PictureProps) {
  const meta = IMAGES[image];
  const priorityAttrs = priority ? ({ fetchpriority: 'high' } as Record<string, string>) : {};
  return (
    <div
      className={cn('relative overflow-hidden', fill ? 'h-full w-full' : 'rounded-[14px]', className)}
      style={{ backgroundColor: meta.color, aspectRatio: fill ? undefined : ratio ?? `${meta.width} / ${meta.height}`, ...style }}
    >
      <img
        src={bestUrl(image, 1080)}
        srcSet={srcSet(image)}
        sizes={sizes}
        width={meta.width}
        height={meta.height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        {...priorityAttrs}
        className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)}
      />
    </div>
  );
}
