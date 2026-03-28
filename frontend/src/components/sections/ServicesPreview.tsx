import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Check, Camera, Cake, Gift, RotateCcw, Flower2, Utensils } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ServicesGridSkeleton } from '../ui/SkeletonLoader';
import { useServices } from '../../hooks/useServices';
import { useServiceSelection } from '../../context/ServiceSelectionContext';

const FALLBACK_SERVICES = [
  {
    id: 'f1', title: 'Birthday Celebrations', category: 'Birthday',
    description: 'Magical balloon arches, neon setups, themed decor — we craft birthdays that are unforgettable.',
    image: '/images/birthday-balloon-arch.webp', icon: Cake, color: 'from-pink-500/20 to-purple-500/10',
  },
  {
    id: 'f2', title: 'Surprise Parties', category: 'Surprise',
    description: 'Perfectly planned secret setups with stunning reveals your loved ones will never see coming.',
    image: '/images/birthday-neon-arch.webp', icon: Gift, color: 'from-amber-500/20 to-orange-500/10',
  },
  {
    id: 'f3', title: 'Event Photography', category: 'Photography',
    description: 'Professional behind-the-scenes and event coverage that captures every precious moment.',
    image: '/images/photography-bts.webp', icon: Camera, color: 'from-blue-500/20 to-cyan-500/10',
  },
  {
    id: 'f4', title: '360° Spinner Booth', category: '360 Spinner',
    description: 'Cinematic slow-motion 360° video experiences your guests will share everywhere.',
    image: '/images/birthday-butterfly-theme.webp', icon: RotateCcw, color: 'from-green-500/20 to-teal-500/10',
  },
  {
    id: 'f5', title: 'Stage & Floral Decor', category: 'Decoration',
    description: 'Elegant stage setups with premium floral arrangements for ceremonies and celebrations.',
    image: '/images/event-stage-floral.webp', icon: Flower2, color: 'from-rose-500/20 to-pink-500/10',
  },
  {
    id: 'f6', title: 'Cultural & Traditional', category: 'Cultural',
    description: 'Authentic traditional event setups honouring culture with beautiful themed decorations.',
    image: '/images/cultural-traditional-decor.webp', icon: Utensils, color: 'from-yellow-500/20 to-amber-500/10',
  },
];

gsap.registerPlugin(ScrollTrigger);

const ServicesPreview: React.FC = () => {
  const { services: rawServices, loading } = useServices();
  const services = rawServices ?? [];
  const sectionRef = useRef<HTMLElement>(null);
  const { toggleService, isSelected } = useServiceSelection();

  const featured = services.filter((s) => s.featured).slice(0, 3);
  const preview = featured.length >= 3 ? featured : services.slice(0, 6);

  useEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.sp-title',
        { opacity: 0, immediateRender: false, y: 30 },
        { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
          scrollTrigger: { trigger: '.sp-title', start: 'top bottom', once: true } }
      );
      gsap.fromTo('.sp-card',
        { opacity: 0, immediateRender: false, y: 40 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: '.sp-grid', start: 'top bottom', once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, [loading]);

  return (
    <section ref={sectionRef} className="py-24 bg-navy-900 border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* Header */}
        <div className="sp-title flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-primary-400 text-sm font-medium uppercase tracking-widest mb-2">What We Offer</p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white leading-tight">
              Our Services
            </h2>
          </div>
          <Link to="/services"
            className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm font-medium transition-colors shrink-0">
            View all services
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <ServicesGridSkeleton count={6} />
        ) : preview.length > 0 ? (
          <div className="sp-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {preview.map((service) => {
              const sel = isSelected(service.id);
              return (
                <div key={service.id}
                  className="sp-card group flex flex-col rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.03] hover:border-primary-500/30 hover:bg-white/[0.05] transition-all duration-300">
                  <div className="relative h-52 overflow-hidden bg-navy-800">
                    <img
                      src={service.images?.[0] || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=75'}
                      alt={service.title}
                      loading="eager"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {service.featured && (
                      <span className="absolute top-3 left-3 bg-accent text-navy-900 text-xs font-bold px-2.5 py-1 rounded-full">
                        Featured
                      </span>
                    )}
                    <button
                      onClick={(e) => { e.preventDefault(); toggleService({ id: service.id, title: service.title, category: service.category, image: service.images?.[0] || '' }); }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-md ${sel ? 'bg-primary-500 text-white' : 'bg-navy-900/80 text-white/60 opacity-0 group-hover:opacity-100 hover:bg-primary-500 hover:text-white'}`}
                    >
                      {sel ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-primary-400 bg-primary-500/10 px-2.5 py-0.5 rounded-full capitalize font-medium">{service.category}</span>
                      {service.pricing.length > 0 && <span className="text-xs text-white/35">From ₹{service.pricing[0].price.toLocaleString('en-IN')}</span>}
                    </div>
                    <h3 className="text-white font-semibold text-base mb-1.5 line-clamp-1">{service.title}</h3>
                    <p className="text-white/45 text-sm leading-relaxed line-clamp-2 flex-1 mb-4">{service.description}</p>
                    <Link to={`/services/${service.id}`} className="inline-flex items-center gap-1.5 text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors mt-auto">
                      View details <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Fallback cards when no backend data yet */
          <div className="sp-grid grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FALLBACK_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.id}
                  className="sp-card group flex flex-col rounded-2xl overflow-hidden border border-white/[0.07] bg-white/[0.03] hover:border-primary-500/40 hover:bg-white/[0.05] transition-all duration-300 cursor-pointer">

                  {/* Image with gradient overlay */}
                  <div className="relative h-52 overflow-hidden bg-navy-800">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t ${service.color} opacity-60`} />
                    {/* Icon badge */}
                    <div className="absolute top-3 left-3 w-9 h-9 rounded-xl bg-navy-900/70 backdrop-blur-sm flex items-center justify-center border border-white/10">
                      <Icon className="w-4 h-4 text-primary-400" />
                    </div>
                    {/* Category pill */}
                    <span className="absolute bottom-3 left-3 text-xs text-white/80 bg-navy-900/70 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-white/10 font-medium">
                      {service.category}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex flex-col flex-1 p-5">
                    <h3 className="text-white font-semibold text-base mb-2 group-hover:text-primary-300 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-white/45 text-sm leading-relaxed flex-1 mb-4">
                      {service.description}
                    </p>
                    <Link to="/services"
                      className="inline-flex items-center gap-1.5 text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors mt-auto">
                      Explore service
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ServicesPreview;
