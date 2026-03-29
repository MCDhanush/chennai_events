import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Tag, MessageCircle, Mail, CheckCircle, Plus, Check, Send, User, Phone as PhoneIcon, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ImageCarousel from '../components/ui/ImageCarousel';
import { ServiceDetailSkeleton } from '../components/ui/SkeletonLoader';
import InquiryBuilder from '../components/ui/InquiryBuilder';
import { useService, useServices } from '../hooks/useServices';
import { useServiceSelection } from '../context/ServiceSelectionContext';
import { useContent } from '../context/ContentContext';
import { inquiriesApi } from '../services/api';

gsap.registerPlugin(ScrollTrigger);

interface InquiryForm {
  name: string;
  phone: string;
  email: string;
  message: string;
}

const ServiceDetail: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', '');

  const { id } = useParams<{ id: string }>();
  const { service, loading, error } = useService(id!);
  const { services: allServices } = useServices();
  const { toggleService, isSelected } = useServiceSelection();
  const contentRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<HTMLDivElement>(null);

  const selected = service ? isSelected(service.id) : false;

  // Inquiry form state
  const [form, setForm] = useState<InquiryForm>({ name: '', phone: '', email: '', message: '' });
  const [formErrors, setFormErrors] = useState<Partial<InquiryForm>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Extra service dropdowns
  const [extraCategory, setExtraCategory]   = useState('');
  const [extraServiceId, setExtraServiceId] = useState('');
  const [extraSelected, setExtraSelected]   = useState<{ id: string; title: string }[]>([]);

  const categories = Array.from(new Set(allServices.map((s) => s.category))).sort();
  const filteredByCategory = extraCategory
    ? allServices.filter((s) => s.category === extraCategory)
    : allServices;

  const handleExtraServiceSelect = (sid: string) => {
    setExtraServiceId(sid);
    if (!sid) return;
    const svc = allServices.find((s) => s.id === sid);
    if (!svc || extraSelected.find((s) => s.id === sid)) return;
    setExtraSelected((prev) => [...prev, { id: svc.id, title: svc.title }]);
  };

  // Auto-add service to selection when page loads
  useEffect(() => {
    if (!service) return;
    if (!isSelected(service.id)) {
      toggleService({
        id: service.id,
        title: service.title,
        category: service.category,
        image: service.images[0],
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [service?.id]);

  // Pre-fill message when service loads
  useEffect(() => {
    if (!service) return;
    setForm((f) => ({
      ...f,
      message: f.message || `I'm interested in your "${service.title}" service. Please share more details and pricing.`,
    }));
  }, [service?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!service) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.detail-section',
        { opacity: 0, immediateRender: false, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' }
      );
      gsap.utils.toArray<HTMLElement>('.scroll-section').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, immediateRender: false, y: 30 },
          {
            opacity: 1, y: 0, duration: 0.6, ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top bottom', once: true },
          }
        );
      });
    }, contentRef);
    return () => ctx.revert();
  }, [service]);

  const handleAddToInquiry = () => {
    if (!service) return;
    toggleService({ id: service.id, title: service.title, category: service.category, image: service.images[0] });
  };

  const handleWhatsApp = () => {
    if (!service) return;
    const name  = form.name  ? `\nName:  ${form.name}`  : '';
    const phone = form.phone ? `\nPhone: ${form.phone}` : '';
    const email = form.email ? `\nEmail: ${form.email}` : '';

    const pricingLines = service.pricing.length > 0
      ? '\n\n💰 Pricing:\n' + service.pricing.map((p) => `  • ${p.name}: ₹${p.price.toLocaleString('en-IN')}${p.description ? ` (${p.description})` : ''}`).join('\n')
      : '';

    const extraLines = extraSelected.length > 0
      ? '\n\n📦 Also interested in:\n' + extraSelected.map((s) => `  • ${s.title}`).join('\n')
      : '';

    const msg = encodeURIComponent(
      `Hi Chennai Events! 👋\n\n📋 Service Inquiry\n${'─'.repeat(30)}` +
      `\n🎉 Service: ${service.title}` +
      `\n📂 Category: ${service.category}` +
      `\n📝 ${service.description}` +
      pricingLines +
      extraLines +
      `\n\n👤 My Details:${name}${phone}${email}` +
      `\n\nPlease confirm availability and share more details. Thank you!`
    );
    window.open(`https://wa.me/${WHATSAPP}?text=${msg}`, '_blank');
  };

  const validate = () => {
    const errs: Partial<InquiryForm> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!form.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^[+]?[\d\s\-()]{7,15}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.message.trim()) errs.message = 'Message is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !service) return;
    setSubmitting(true);
    try {
      const allServiceIds = [service.id, ...extraSelected.map((s) => s.id)];
      await inquiriesApi.create({
        name:       form.name,
        phone:      form.phone,
        email:      form.email,
        message:    form.message,
        serviceId:  service.id,
        serviceIds: allServiceIds,
      });
      setSubmitted(true);
      toast.success('Inquiry sent! We will contact you shortly.');
    } catch {
      toast.error('Failed to send. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
          <Link to="/services" className="text-primary-400 hover:text-primary-300">Back to Services</Link>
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
          <Link to="/services" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Services
          </Link>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* ── Main two-column grid ── */}
          <div className="grid lg:grid-cols-2 gap-12">

            {/* ── Left: Photo + service info ── */}
            <div className="space-y-6">
              {/* Image carousel */}
              <div className="detail-section">
                <ImageCarousel
                  images={service.images.length > 0 ? service.images : ['https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&q=80']}
                  className="h-[400px] lg:h-[460px]"
                />
                {service.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {service.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1.5 text-sm text-primary-400 bg-primary-500/10 border border-primary-500/20 px-3 py-1 rounded-full">
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Service header */}
              <div className="detail-section">
                <div className="flex items-center gap-3 mb-3">
                  <span className="bg-primary-500/20 text-primary-400 text-sm font-medium px-3 py-1 rounded-full capitalize">
                    {service.category}
                  </span>
                  {service.featured && (
                    <span className="bg-accent/20 text-accent text-sm font-medium px-3 py-1 rounded-full">Featured</span>
                  )}
                </div>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-3">{service.title}</h1>
                <p className="text-white/70 leading-relaxed">{service.description}</p>
              </div>

              {/* Pricing */}
              {service.pricing.length > 0 && (
                <div className="detail-section">
                  <h2 className="text-xl font-semibold text-white mb-4">Pricing Packages</h2>
                  <div className="space-y-3">
                    {service.pricing.map((tier, idx) => (
                      <div key={idx} className="glass-card p-4 flex items-center justify-between hover:border-primary-500/30 transition-colors">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-4 h-4 text-primary-400" />
                            <span className="text-white font-medium">{tier.name}</span>
                          </div>
                          <p className="text-white/50 text-sm pl-6">{tier.description}</p>
                        </div>
                        <div className="text-right shrink-0 ml-4">
                          <div className="text-2xl font-bold text-accent">₹{tier.price.toLocaleString('en-IN')}</div>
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
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
                    selected
                      ? 'bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400'
                      : 'bg-primary-500/10 border border-primary-500/30 text-primary-400 hover:bg-primary-500/20'
                  }`}
                >
                  {selected ? <><Check className="w-4 h-4" />Added to Inquiry — Click to Remove</> : <><Plus className="w-4 h-4" />Add to Inquiry (combine with other services)</>}
                </button>
              </div>
            </div>

            {/* ── Right: Inquiry form ── */}
            <div className="detail-section">
              <div className="glass-card p-6 sticky top-28">
                {submitted ? (
                  <div className="text-center py-10 space-y-4">
                    <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                      <Check className="w-8 h-8 text-green-400" />
                    </div>
                    <h3 className="text-white font-semibold text-xl">Inquiry Sent!</h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      We've received your details for <span className="text-white/70 font-medium">{service.title}</span>.<br />
                      We'll get back to you within 24 hours.
                    </p>
                    <button
                      onClick={() => { setSubmitted(false); setForm({ name: '', phone: '', email: '', message: `I'm interested in your "${service.title}" service. Please share more details and pricing.` }); }}
                      className="btn-primary px-6 py-2.5 text-sm"
                    >
                      Send Another Inquiry
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold text-white">Send an Inquiry</h2>
                      <p className="text-white/40 text-sm mt-1">Fill in your details and we'll get back to you shortly.</p>
                    </div>

                    {/* Current service badge */}
                    <div className="flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-lg px-3 py-2 mb-4">
                      <Mail className="w-4 h-4 text-primary-400 shrink-0" />
                      <span className="text-primary-300 text-sm font-medium truncate">{service.title}</span>
                    </div>

                    {/* Add more services — two cascading dropdowns */}
                    {allServices.length > 0 && (
                      <div className="mb-4 space-y-2">
                        <p className="text-white/40 text-xs flex items-center gap-1.5">
                          <Filter className="w-3 h-3" />
                          Add more services to this inquiry <span className="text-white/25">(optional)</span>
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={extraCategory}
                            onChange={(e) => { setExtraCategory(e.target.value); setExtraServiceId(''); }}
                            className="input-field text-sm py-2"
                          >
                            <option value="">All categories</option>
                            {categories.map((cat) => (
                              <option key={cat} value={cat} className="bg-navy-800">{cat}</option>
                            ))}
                          </select>
                          <select
                            value={extraServiceId}
                            onChange={(e) => handleExtraServiceSelect(e.target.value)}
                            className="input-field text-sm py-2"
                          >
                            <option value="">Select service</option>
                            {filteredByCategory
                              .filter((s) => s.id !== service.id)
                              .map((s) => (
                                <option key={s.id} value={s.id} className="bg-navy-800">{s.title}</option>
                              ))}
                          </select>
                        </div>
                        {extraSelected.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {extraSelected.map((s) => (
                              <span key={s.id} className="inline-flex items-center gap-1 bg-primary-500/20 text-primary-300 text-xs px-2.5 py-1 rounded-full">
                                {s.title}
                                <button type="button" onClick={() => setExtraSelected((p) => p.filter((x) => x.id !== s.id))} className="hover:text-red-400">×</button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Name */}
                      <div>
                        <label className="label-text flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5" />
                          Your Name *
                        </label>
                        <input
                          value={form.name}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                          placeholder="Ramesh Kumar"
                          className={`input-field ${formErrors.name ? 'border-red-500' : ''}`}
                        />
                        {formErrors.name && <p className="text-red-400 text-xs mt-1">{formErrors.name}</p>}
                      </div>

                      {/* Phone + Email */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="label-text flex items-center gap-1.5">
                            <PhoneIcon className="w-3.5 h-3.5" />
                            Phone *
                          </label>
                          <input
                            value={form.phone}
                            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                            placeholder="+91 98765 43210"
                            className={`input-field ${formErrors.phone ? 'border-red-500' : ''}`}
                          />
                          {formErrors.phone && <p className="text-red-400 text-xs mt-1">{formErrors.phone}</p>}
                        </div>
                        <div>
                          <label className="label-text flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5" />
                            Email *
                          </label>
                          <input
                            type="email"
                            value={form.email}
                            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                            placeholder="you@email.com"
                            className={`input-field ${formErrors.email ? 'border-red-500' : ''}`}
                          />
                          {formErrors.email && <p className="text-red-400 text-xs mt-1">{formErrors.email}</p>}
                        </div>
                      </div>

                      {/* Message */}
                      <div>
                        <label className="label-text">Message *</label>
                        <textarea
                          value={form.message}
                          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                          rows={4}
                          placeholder="Tell us about your event — date, venue, guest count..."
                          className={`input-field resize-none ${formErrors.message ? 'border-red-500' : ''}`}
                        />
                        {formErrors.message && <p className="text-red-400 text-xs mt-1">{formErrors.message}</p>}
                      </div>

                      {/* Submit */}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-2 py-3 btn-primary font-semibold text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        {submitting ? (
                          <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>Sending...</>
                        ) : (
                          <><Send className="w-4 h-4" />Send Inquiry</>
                        )}
                      </button>

                      {/* WhatsApp alternative */}
                      <button
                        type="button"
                        onClick={handleWhatsApp}
                        className="w-full flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl text-sm transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Or Chat on WhatsApp
                      </button>
                    </form>
                  </>
                )}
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
                      <p className="text-white/70 leading-relaxed whitespace-pre-line">{section.content}</p>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <InquiryBuilder />
      <Footer />
    </div>
  );
};

export default ServiceDetail;
