import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import gsap from 'gsap';

const STATS = [
  { value: '500+', label: 'Events Delivered' },
  { value: '98%',  label: 'Happy Clients' },
  { value: '8+',   label: 'Years Experience' },
  { value: '50+',  label: 'Premium Services' },
];

const Hero: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-line',
        { opacity: 0, y: 24, immediateRender: false },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: 0.1 }
      );
      gsap.fromTo('.hero-sub',
        { opacity: 0, y: 16, immediateRender: false },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.55 }
      );
      gsap.fromTo('.hero-btn',
        { opacity: 0, y: 12, immediateRender: false },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', delay: 0.75 }
      );
      gsap.fromTo('.hero-stat',
        { opacity: 0, y: 16, immediateRender: false },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', delay: 0.95 }
      );
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-navy-900">
      {/* Subtle background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(37,99,235,0.12) 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      </div>

      <div ref={containerRef} className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-24 text-center">

        {/* Label */}
        <p className="hero-line text-sm font-medium text-primary-400 tracking-widest uppercase mb-6">
          Chennai's Premier Event Management
        </p>

        {/* Headline */}
        <h1 className="font-display leading-tight tracking-tight mb-6">
          <span className="hero-line block text-5xl sm:text-6xl md:text-7xl font-bold text-white">
            Creating Unforgettable
          </span>
          <span className="hero-line block text-5xl sm:text-6xl md:text-7xl font-bold"
            style={{ background: 'linear-gradient(135deg, #60a5fa, #38bdf8, #f59e0b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Event Experiences
          </span>
        </h1>

        {/* Subtitle */}
        <p className="hero-sub text-lg sm:text-xl text-white/55 max-w-2xl mx-auto mb-10 leading-relaxed">
          From intimate birthday surprises to grand corporate galas —
          we bring your vision to life with precision and passion.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-20">
          <Link to="/services"
            className="hero-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl text-base transition-all duration-200 hover:shadow-lg hover:shadow-primary-500/30 hover:-translate-y-0.5">
            Explore Services
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/contact"
            className="hero-btn w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-white/15 hover:border-white/30 text-white/70 hover:text-white font-semibold rounded-xl text-base transition-all duration-200 hover:-translate-y-0.5">
            Get Free Quote
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/[0.06] rounded-2xl overflow-hidden border border-white/[0.06]">
          {STATS.map((s) => (
            <div key={s.label} className="hero-stat bg-navy-900 px-6 py-5 text-center">
              <div className="text-2xl sm:text-3xl font-display font-bold text-white mb-1">{s.value}</div>
              <div className="text-xs text-white/40 uppercase tracking-wide">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 opacity-30"
        onClick={() => window.scrollBy({ top: window.innerHeight, behavior: 'smooth' })}>
        <ChevronDown className="w-5 h-5 text-white animate-bounce cursor-pointer" />
      </div>
    </section>
  );
};

export default Hero;
