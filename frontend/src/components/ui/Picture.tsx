import type { CSSProperties } from 'react';

interface Props {
  /** Path without extension; an .avif sibling and a .webp (or the given ext) must exist. */
  base: string;
  ext?: 'webp' | 'jpg';
  alt: string;
  width: number;
  height: number;
  /** Optional smaller width variant (`${base}-${small}.avif/.webp`). */
  small?: number;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  draggable?: boolean;
}

/** AVIF first, WebP/JPEG fallback, explicit dimensions to prevent layout shift. */
export function Picture({ base, ext = 'webp', alt, width, height, small, sizes, eager, className, style, draggable }: Props) {
  const stem = base.replace(/-\d+$/, '');
  // Small variants are always emitted as AVIF + WebP by scripts/optimize-images.mjs.
  const set = (fmt: string) =>
    small ? `${stem}-${small}.${fmt === 'avif' ? 'avif' : 'webp'} ${small}w, ${base}.${fmt} ${width}w` : `${base}.${fmt}`;
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={set('avif')} sizes={small ? sizes : undefined} />
      <img
        src={`${base}.${ext}`}
        srcSet={small ? set(ext) : undefined}
        sizes={small ? sizes : undefined}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        draggable={draggable}
      />
    </picture>
  );
}
