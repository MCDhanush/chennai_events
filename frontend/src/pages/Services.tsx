import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, Check, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import InquiryBuilder from '../components/ui/InquiryBuilder';
import { ServicesGridSkeleton } from '../components/ui/SkeletonLoader';
import { useServices } from '../hooks/useServices';
import { useServiceSelection } from '../context/ServiceSelectionContext';

gsap.registerPlugin(ScrollTrigger);

const Services: React.FC = () => {
  const { services, loading, error } = useServices();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const headerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { toggleService, isSelected } = useServiceSelection();

  const categories = React.useMemo(() => {
    const cats = Array.from(new Set(services.map((s) => s.category))).filter(Boolean).sort();
    return ['All', ...cats];
  }, [services]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, immediateRender: false, y: 40 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, []);

  // Stagger cards when they appear
  useEffect(() => {
    if (loading || !gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.service-card-item',
        { opacity: 0, immediateRender: false, y: 30, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: 0.07,
          ease: 'power2.out',
        }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [loading, services, category, search]);

  const filtered = services.filter((s) => {
    const matchSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchCategory =
      category === 'All' || s.category.toLowerCase() === category.toLowerCase();
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar />

      {/* Hero header */}
      <div className="pt-32 pb-16 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.15),transparent_60%)]" />
        <div ref={headerRef} className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-medium mb-3 tracking-wide uppercase text-sm">
            What We Offer
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">
            Our <span className="gradient-text">Services</span>
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Explore our event services. Select multiple to build a custom inquiry in one go.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-white/40 text-sm">
            <Plus className="w-4 h-4 text-primary-400" />
            <span>Click the <strong className="text-white/60">+ Add to Inquiry</strong> button on any card to combine services</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field pl-10"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-white/40 shrink-0" />
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === cat
                    ? 'bg-primary-500 text-white'
                    : 'bg-white/10 text-white/70 hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {!loading && (
          <p className="text-white/40 text-sm mb-6">
            Showing {filtered.length} of {services.length} service{services.length !== 1 ? 's' : ''}
          </p>
        )}

        {/* Grid */}
        {loading ? (
          <ServicesGridSkeleton count={6} />
        ) : error ? (
          <div className="text-center py-20 text-red-400">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-white/40 text-lg">No services found matching your search.</p>
            <button
              onClick={() => { setSearch(''); setCategory('All'); }}
              className="mt-4 text-primary-400 hover:text-primary-300 text-sm"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div ref={gridRef} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((service) => {
              const sel = isSelected(service.id);
              return (
                <div key={service.id} className="service-card-item group relative glass-card overflow-hidden hover:border-primary-500/30 transition-all duration-300 hover:-translate-y-1">
                  {/* Image */}
                  <div className="relative overflow-hidden">
                    <img
                      src={service.images?.[0] || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=75'}
                      alt={service.title}
                      loading="lazy"
                      className="w-full h-52 object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    {service.featured && (
                      <span className="absolute top-3 left-3 bg-accent text-navy-900 text-xs font-bold px-2.5 py-1 rounded-full">
                        Featured
                      </span>
                    )}
                    {/* Multi-select toggle */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        toggleService({
                          id: service.id,
                          title: service.title,
                          category: service.category,
                          image: service.images?.[0] || '',
                        });
                      }}
                      className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                        sel
                          ? 'bg-primary-500 text-white scale-110'
                          : 'bg-navy-900/70 text-white/60 hover:bg-primary-500/80 hover:text-white opacity-0 group-hover:opacity-100'
                      }`}
                      title={sel ? 'Remove from inquiry' : 'Add to inquiry'}
                    >
                      {sel ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-primary-400 bg-primary-500/10 px-2.5 py-0.5 rounded-full capitalize font-medium">
                        {service.category}
                      </span>
                      {service.pricing.length > 0 && (
                        <span className="text-xs text-accent/80 bg-accent/10 px-2.5 py-0.5 rounded-full">
                          From ₹{service.pricing[0].price.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-300 transition-colors line-clamp-1">
                      {service.title}
                    </h3>
                    <p className="text-white/60 text-sm leading-relaxed line-clamp-2 mb-4">
                      {service.description}
                    </p>

                    {service.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {service.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded-full">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Link
                        to={`/services/${service.id}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 btn-primary text-sm"
                      >
                        View Details
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        onClick={() =>
                          toggleService({
                            id: service.id,
                            title: service.title,
                            category: service.category,
                            image: service.images?.[0] || '',
                          })
                        }
                        className={`px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                          sel
                            ? 'bg-primary-500/20 border-primary-500/40 text-primary-400'
                            : 'bg-white/5 border-white/10 text-white/50 hover:border-primary-500/30 hover:text-primary-400'
                        }`}
                        title={sel ? 'Remove from inquiry' : 'Add to inquiry'}
                      >
                        {sel ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating inquiry builder */}
      <InquiryBuilder />

      <Footer />
    </div>
  );
};

export default Services;
