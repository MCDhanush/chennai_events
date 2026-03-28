import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const TESTIMONIALS = [
  {
    name: 'Priya Rajan',
    role: 'Birthday Celebration',
    avatar: 'PR',
    rating: 5,
    text: "Chennai Events made my daughter's 18th birthday an absolute dream! The decorations, the surprise element, the 360° spinner — everything was perfect. Guests are still talking about it weeks later!",
    location: 'Anna Nagar, Chennai',
  },
  {
    name: 'Karthik Subramanian',
    role: 'Corporate Event',
    avatar: 'KS',
    rating: 5,
    text: 'We hired them for our annual company day. Professional, punctual, and incredibly creative. The photography team captured every moment beautifully. Will absolutely work with them again.',
    location: 'Nungambakkam, Chennai',
  },
  {
    name: 'Meera & Vikram',
    role: 'Wedding Reception',
    avatar: 'MV',
    rating: 5,
    text: 'The wedding reception exceeded all our expectations. From the floral arrangements to the lighting — pure magic! The team was responsive and made the entire planning stress-free.',
    location: 'Adyar, Chennai',
  },
  {
    name: 'Ananya Krishnan',
    role: 'Surprise Party',
    avatar: 'AK',
    rating: 5,
    text: 'Planned a surprise anniversary party for my parents and Chennai Events executed it flawlessly. My parents were genuinely shocked and thrilled. The attention to detail was remarkable!',
    location: 'T. Nagar, Chennai',
  },
];

const Testimonials: React.FC = () => {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const autoRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback((idx: number, dir: 1 | -1 = 1) => {
    if (animating || !cardRef.current) return;
    setAnimating(true);
    gsap.to(cardRef.current, {
      opacity: 0, x: dir * -40, duration: 0.25, ease: 'power2.in',
      onComplete: () => {
        setActive(idx);
        gsap.fromTo(cardRef.current,
          { opacity: 0, x: dir * 40 },
          { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out', onComplete: () => setAnimating(false) }
        );
      },
    });
  }, [animating]);

  const next = useCallback(() => goTo((active + 1) % TESTIMONIALS.length, 1), [active, goTo]);
  const prev = useCallback(() => goTo((active - 1 + TESTIMONIALS.length) % TESTIMONIALS.length, -1), [active, goTo]);

  useEffect(() => {
    autoRef.current = setInterval(next, 5000);
    return () => { if (autoRef.current) clearInterval(autoRef.current); };
  }, [next]);

  const resetAuto = () => {
    if (autoRef.current) clearInterval(autoRef.current);
    autoRef.current = setInterval(next, 5000);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.t-header',
        { opacity: 0, immediateRender: false, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const t = TESTIMONIALS[active];

  return (
    <section ref={sectionRef} className="py-24 bg-navy-900 border-t border-white/[0.06]">
      <div className="max-w-3xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="t-header text-center mb-12">
          <p className="text-primary-400 text-sm font-medium uppercase tracking-widest mb-2">Client Stories</p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold text-white">What Our Clients Say</h2>
        </div>

        {/* Card */}
        <div ref={cardRef}
          className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-8 sm:p-10 mb-8">
          {/* Stars */}
          <div className="flex gap-1 mb-5">
            {[...Array(t.rating)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-accent text-accent" />
            ))}
          </div>
          <p className="text-white/70 text-base sm:text-lg leading-relaxed mb-8">
            "{t.text}"
          </p>
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-primary-500/20 border border-primary-500/30 flex items-center justify-center text-primary-300 font-bold text-sm shrink-0">
              {t.avatar}
            </div>
            <div>
              <p className="text-white font-semibold text-sm">{t.name}</p>
              <p className="text-white/40 text-xs mt-0.5">{t.role} · {t.location}</p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button key={i}
                onClick={() => { goTo(i, i > active ? 1 : -1); resetAuto(); }}
                className="rounded-full transition-all duration-300"
                style={{ width: i === active ? 20 : 6, height: 6, background: i === active ? '#2563eb' : 'rgba(255,255,255,0.2)' }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={() => { prev(); resetAuto(); }}
              className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white/25 transition-all">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={() => { next(); resetAuto(); }}
              className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:border-white/25 transition-all">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
