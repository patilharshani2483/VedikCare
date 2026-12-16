import { useRef, useState } from 'react';
import { Icon } from '../ui/Icon';

interface Slide { kind: 'cutout' | 'photo'; base: string; ext?: string; w: number; h: number; alt: string; small?: number; label: string }

const slides: Slide[] = [
  { kind: 'cutout', base: '/assets/product/sachet-front', w: 620, h: 908, small: 420, alt: 'VedikCare Protein Powder chocolate sachet, front of pack', label: 'Sachet' },
  { kind: 'photo', base: '/assets/brand/og-image', ext: 'jpg', w: 1200, h: 630, small: 720, alt: 'The box of 28 serves beside a single-serve sachet', label: 'Box of 28' },
  { kind: 'cutout', base: '/assets/product/sachet-torn-body', w: 620, h: 908, alt: 'An opened VedikCare sachet', label: 'Opened' },
  { kind: 'cutout', base: '/assets/hero/glass-shake', w: 416, h: 915, alt: 'A glass of chocolate shake made with one sachet (serving suggestion)', label: 'Serving suggestion' },
];

/**
 * Product imagery: crossfading slides, accessible thumbnails and arrows,
 * mouse hover-zoom that follows the pointer, and swipe on touch screens.
 */
export function Gallery() {
  const [i, setI] = useState(0);
  const main = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const go = (d: number) => setI((n) => (n + d + slides.length) % slides.length);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !main.current) return;
    const r = main.current.getBoundingClientRect();
    main.current.style.setProperty('--zx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    main.current.style.setProperty('--zy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  };

  return (
    <div className="gallery">
      <div
        ref={main}
        className="gallery__main"
        onPointerMove={onMove}
        onPointerEnter={(e) => e.pointerType === 'mouse' && main.current?.classList.add('is-zoom')}
        onPointerLeave={() => main.current?.classList.remove('is-zoom')}
        onPointerDown={(e) => { if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY }; }}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
        }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
      >
        {slides.map((s, n) => {
          const stem = s.base;
          return (
            <figure key={s.base} className={`gallery__slide gallery__slide--${s.kind}${n === i ? ' is-active' : ''}`} aria-hidden={n !== i}>
              <picture>
                <source type="image/avif" srcSet={s.small ? `${stem}-${s.small}.avif ${s.small}w, ${stem}.avif ${s.w}w` : `${stem}.avif`} sizes="(max-width: 900px) 90vw, 50vw" />
                <img
                  src={`${stem}.${s.ext ?? 'webp'}`}
                  srcSet={s.small ? `${stem}-${s.small}.webp ${s.small}w, ${stem}.${s.ext ?? 'webp'} ${s.w}w` : undefined}
                  sizes="(max-width: 900px) 90vw, 50vw"
                  alt={s.alt}
                  width={s.w}
                  height={s.h}
                  loading={n === 0 ? 'eager' : 'lazy'}
                  fetchPriority={n === 0 ? 'high' : undefined}
                />
              </picture>
              {s.label === 'Serving suggestion' && <figcaption>Serving suggestion</figcaption>}
            </figure>
          );
        })}
        <button type="button" className="gallery__nav gallery__nav--prev" aria-label="Previous image" onClick={() => go(-1)}><Icon name="arrow" /></button>
        <button type="button" className="gallery__nav gallery__nav--next" aria-label="Next image" onClick={() => go(1)}><Icon name="arrow" /></button>
        <span className="gallery__count tabular" aria-hidden="true">{String(i + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
      </div>
      <div className="gallery__thumbs" role="group" aria-label="Product images">
        {slides.map((s, n) => (
          <button key={s.base} type="button" className={`gallery__thumb${n === i ? ' is-active' : ''}`} aria-label={`Show image ${n + 1}: ${s.label}`} aria-pressed={n === i} onClick={() => setI(n)}>
            <img src={`${s.small ? `${s.base}-${s.small}` : s.base}.webp`} alt="" width={120} height={120} loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
