import React, { useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Tag, MessageCircle, Mail, CheckCircle, Plus, Check } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ImageCarousel from '../components/ui/ImageCarousel';
import { ServiceDetailSkeleton } from '../components/ui/SkeletonLoader';
import InquiryBuilder from '../components/ui/InquiryBuilder';
import { useService } from '../hooks/useServices';
import { useServiceSelection } from '../context/ServiceSelectionContext';
import { useContent } from '../context/ContentContext';

gsap.registerPlugin(ScrollTrigger);

const ServiceDetail: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');
  const EMAIL = get('contact_email', import.meta.env.VITE_CONTACT_EMAIL || 'info@chennaievents.com');

  const { id } = useParams<{ id: string }>();
  const { service, loading, error } = useService(id!);
  const { toggleService, isSelected } = useServiceSelection();
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<HTMLDivElement>(null);

  const selected = service ? isSelected(service.id) : false;

  useEffect(() => {
    if (!service) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.detail-section',
        { opacity: 0, immediateRender: false, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
      );

      // Scroll-triggered section reveals
      gsap.utils.toArray<HTMLElement>('.scroll-section').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, immediateRender: false, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              once: true,
            },
          }
        );
      });
    }, contentRef);
    return () => ctx.revert();
  }, [service]);

  const handleAddToInquiry = () => {
    if (!service) return;
    toggleService({
      id: service.id,
      title: service.title,
      category: service.category,
      image: service.images[0],
    });
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hi Chennai Events! 👋\n\nI'm interested in your "${service?.title}" service.\nCould you please share more details and pricing?\n\nThank you!`
    );
    window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Inquiry: ${service?.title}`);
    const body = encodeURIComponent(
      `Hello Chennai Events,\n\nI am interested in your "${service?.title}" service.\n\nPlease send me more details and pricing.\n\nThank you.`
    );
    window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-900">
        <Navbar />
        <ServiceDetailSkeleton />
        <Footer />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="min-h-screen bg-navy-900">
        <Navbar />
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-white/50">
          <p className="text-2xl mb-4">Service not found</p>
          <Link to="/services" className="text-primary-400 hover:text-primary-300">
            Back to Services
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar />

      <div className="pt-24 pb-24" ref={contentRef}>
        {/* Back link */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Services
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Left: Images */}
            <div className="detail-section">
              <ImageCarousel
                images={
                  service.images.length > 0
                    ? service.images
                    : ['https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80']
                }
                className="h-[400px] lg:h-[500px]"
              />

              {service.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {service.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 text-sm text-primary-400 bg-primary-500/10 border border-primary-500/20 px-3 py-1 rounded-full"
                    >
                      <Tag className="w-3 h-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Details */}
            <div className="space-y-6">
              {/* Header */}
              <div className="detail-section">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-primary-500/20 text-primary-400 text-sm font-medium px-3 py-1 rounded-full capitalize">
                    {service.category}
                  </span>
                  {service.featured && (
                    <span className="bg-accent/20 text-accent text-sm font-medium px-3 py-1 rounded-full">
                      Featured
                    </span>
                  )}
                </div>
                <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">
                  {service.title}
                </h1>
                <p className="text-white/70 text-lg leading-relaxed">{service.description}</p>
              </div>

              {/* Pricing */}
              {service.pricing.length > 0 && (
                <div className="detail-section">
                  <h2 className="text-xl font-semibold text-white mb-4">Pricing Packages</h2>
                  <div className="space-y-3">
                    {service.pricing.map((tier, idx) => (
                      <div
                        key={idx}
                        className="glass-card p-4 flex items-center justify-between hover:border-primary-500/30 transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-4 h-4 text-primary-400" />
                            <span className="text-white font-medium">{tier.name}</span>
                          </div>
                          <p className="text-white/50 text-sm pl-6">{tier.description}</p>
                        </div>
                        <div className="text-right shrink-0 ml-4">
                          <div className="text-2xl font-bold text-accent">
                            ₹{tier.price.toLocaleString('en-IN')}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add to inquiry */}
              <div className="detail-section">
                <button
                  onClick={handleAddToInquiry}
                  className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm transition-all ${
                    selected
                      ? 'bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400'
                      : 'bg-primary-500/10 border border-primary-500/30 text-primary-400 hover:bg-primary-500/20'
                  }`}
                >
                  {selected ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Inquiry — Click to Remove
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add to Inquiry (combine with other services)
                    </>
                  )}
                </button>
              </div>

              {/* CTA */}
              <div className="detail-section flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleWhatsApp}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  WhatsApp Enquiry
                </button>
                <button
                  onClick={handleEmail}
                  className="flex-1 btn-secondary py-4 gap-2 inline-flex items-center justify-center"
                >
                  <Mail className="w-5 h-5" />
                  Email Us
                </button>
              </div>
            </div>
          </div>

          {/* ── Dynamic Custom Sections ── */}
          {service.sections && service.sections.length > 0 && (
            <div ref={sectionsRef} className="mt-16 space-y-8">
              <h2 className="text-3xl font-display font-bold text-white text-center">Service Details</h2>
              <div className="grid md:grid-cols-2 gap-6">
                {service.sections
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((section) => (
                    <div key={section.id} className="scroll-section glass-card p-6">
                      <h3 className="text-lg font-semibold text-primary-300 mb-3 flex items-center gap-2">
                        <span className="w-1.5 h-5 bg-primary-500 rounded-full" />
                        {section.title}
                      </h3>
                      <p className="text-white/70 leading-relaxed whitespace-pre-line">
                        {section.content}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating inquiry builder */}
      <InquiryBuilder />

      <Footer />
    </div>
  );
};

export default ServiceDetail;
