import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const GALLERY = [
  { src: '/images/birthday-balloon-arch.webp',    alt: 'Birthday balloon arch decoration',  col: 'col-span-1', row: 'row-span-2' },
  { src: '/images/birthday-butterfly-theme.webp', alt: 'Butterfly themed birthday setup',   col: 'col-span-1', row: 'row-span-1' },
  { src: '/images/event-stage-floral.webp',       alt: 'Elegant floral stage decoration',   col: 'col-span-1', row: 'row-span-1' },
  { src: '/images/birthday-neon-arch.webp',       alt: 'Neon balloon arch celebration',     col: 'col-span-2', row: 'row-span-1' },
  { src: '/images/photography-bts.webp',          alt: 'Behind-the-scenes photography',     col: 'col-span-1', row: 'row-span-1' },
  { src: '/images/cultural-traditional-decor.webp', alt: 'Traditional cultural decoration', col: 'col-span-1', row: 'row-span-2' },
  { src: '/images/birthday-mermaid-theme.webp',   alt: 'Mermaid themed birthday party',     col: 'col-span-1', row: 'row-span-1' },
  { src: '/images/birthday-balloon-arch.webp',    alt: 'Birthday celebration setup',        col: 'col-span-1', row: 'row-span-1' },
];

const Gallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.gl-header',
        { opacity: 0, immediateRender: false, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
          scrollTrigger: { trigger: '.gl-header', start: 'top bottom', once: true } }
      );
      gsap.fromTo('.g-item',
        { opacity: 0, immediateRender: false },
        { opacity: 1, duration: 0.5, stagger: 0.07, ease: 'power1.out',
          scrollTrigger: { trigger: '.gl-grid', start: 'top bottom', once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const prev = () => setLightbox((l) => l !== null ? (l - 1 + GALLERY.length) % GALLERY.length : null);
  const next = () => setLightbox((l) => l !== null ? (l + 1) % GALLERY.length : null);

  useEffect(() => {
    if (lightbox === null) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [lightbox]);

  return (
    <section ref={sectionRef} className="py-24 bg-navy-900 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="gl-header mb-12">
          <p className="text-primary-400 text-sm font-medium uppercase tracking-widest mb-2">Our Work</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">A Glimpse of Our Creations</h2>
        </div>

        {/* Bento grid */}
        <div className="gl-grid grid grid-cols-2 md:grid-cols-4 gap-3" style={{ gridTemplateRows: 'repeat(3, 200px)' }}>
          {GALLERY.map((img, idx) => (
            <div key={idx}
              className={`g-item relative group cursor-pointer overflow-hidden rounded-xl bg-navy-800 ${img.col} ${img.row}`}
              onClick={() => setLightbox(idx)}>
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={() => setLightbox(null)}>
          <button onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <img src={GALLERY[lightbox].src} alt={GALLERY[lightbox].alt}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 w-10 h-10 rounded-xl border border-white/15 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
          <button onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-9 h-9 rounded-xl border border-white/15 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
};

export default Gallery;
