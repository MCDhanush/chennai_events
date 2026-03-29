import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MapPin, Phone, Mail, MessageCircle, Send, Clock, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import InquiryBuilder from '../components/ui/InquiryBuilder';
import { inquiriesApi } from '../services/api';
import { useServices } from '../hooks/useServices';
import { useServiceSelection } from '../context/ServiceSelectionContext';
import { useContent } from '../context/ContentContext';
import type { InquiryInput, SelectedService } from '../types';

type FormErrors = Partial<Record<keyof InquiryInput | 'general', string>>;

const Contact: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', '');
  const EMAIL_CONTACT = get('contact_email', '');
  const PHONE = get('contact_phone', '');

  const location = useLocation();
  const { selectedServices: ctxSelected, clearSelection } = useServiceSelection();
  const { services } = useServices();
  const sectionRef = useRef<HTMLElement>(null);

  // Pre-fill from navigation state (coming from inquiry builder)
  const navSelected: SelectedService[] = location.state?.selectedServices ?? [];

  // Local copy for the form (merged from nav state + context)
  const [formSelected, setFormSelected] = useState<SelectedService[]>(() => {
    const merged = [...ctxSelected];
    navSelected.forEach((ns) => {
      if (!merged.find((s) => s.id === ns.id)) merged.push(ns);
    });
    return merged;
  });

  const [values, setValues] = useState<InquiryInput>({
    name: '',
    email: '',
    phone: '',
    serviceIds: formSelected.map((s) => s.id),
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Cascading dropdowns
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');

  const categories = Array.from(new Set(services.map((s) => s.category).filter(Boolean))).sort();
  const filteredServices = selectedCategory
    ? services.filter((s) => (s.category ?? '') === selectedCategory)
    : services;
  const selectedServiceDetail = services.find((s) => s.id === selectedServiceId) ?? null;

  // Keep serviceIds in sync with formSelected
  useEffect(() => {
    setValues((v) => ({ ...v, serviceIds: formSelected.map((s) => s.id) }));
  }, [formSelected]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header entrance
      gsap.fromTo(
        '.contact-header',
        { opacity: 0, immediateRender: false, y: 50 },
        { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
      );
      // Form + info cards stagger
      gsap.fromTo(
        '.contact-animate',
        { opacity: 0, immediateRender: false, y: 40 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: 0.2 }
      );
      // Info items slide in from left
      gsap.fromTo(
        '.contact-info-item',
        { opacity: 0, immediateRender: false, x: -30 },
        {
          opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out', delay: 0.4,
          scrollTrigger: { trigger: '.contact-info-item', start: 'top bottom', once: true },
        }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
  };

  const validate = () => {
    const errs: FormErrors = {};
    if (!values.name.trim()) errs.name = 'Name is required';
    else if (values.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!values.email.trim()) errs.email = 'Email is required';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email)) errs.email = 'Invalid email address';
    if (!values.phone.trim()) errs.phone = 'Phone is required';
    else if (!/^[+]?[\d\s\-()]{7,15}$/.test(values.phone.trim())) errs.phone = 'Enter a valid phone number';
    if (!values.message.trim()) errs.message = 'Message is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const payload: InquiryInput = {
        ...values,
        serviceIds: formSelected.map((s) => s.id),
        serviceId: formSelected[0]?.id,
      };
      await inquiriesApi.create(payload);
      toast.success('Inquiry submitted! We will contact you shortly.');
      setSubmitted(true);
      clearSelection();
      setFormSelected([]);
      setValues({ name: '', email: '', phone: '', serviceIds: [], message: '' });
    } catch {
      toast.error('Failed to submit. Please try again or contact us directly.');
    } finally {
      setLoading(false);
    }
  };

  const buildWhatsAppMsg = () => {
    const name = values.name || 'a potential client';
    const serviceList =
      formSelected.length > 0
        ? `\n\nServices I'm interested in:\n${formSelected.map((s) => `• ${s.title}`).join('\n')}`
        : '';
    const msgNote = values.message ? `\n\nMessage: ${values.message}` : '';
    return encodeURIComponent(
      `Hi Chennai Events! 👋\n\nMy name is ${name}. I'd like to inquire about your event services.${serviceList}${msgNote}\n\nThank you!`
    );
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=${buildWhatsAppMsg()}`, '_blank');
  };

  const toggleFormService = (service: { id: string; title: string; category: string }) => {
    setFormSelected((prev) => {
      if (prev.find((s) => s.id === service.id)) {
        return prev.filter((s) => s.id !== service.id);
      }
      return [...prev, service];
    });
  };

  const isFormSelected = (id: string) => formSelected.some((s) => s.id === id);

  const handleServiceSelect = (id: string) => {
    setSelectedServiceId(id);
    if (!id) return;
    const service = services.find((s) => s.id === id);
    if (!service || isFormSelected(id)) return;
    toggleFormService(service);
    if (!values.message) {
      setValues((v) => ({
        ...v,
        message: `I'm interested in your "${service.title}" service. Please share more details and pricing.`,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-navy-900">
      <Navbar />

      {/* Hero */}
      <div className="pt-32 pb-16 bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.15),transparent_60%)]" />
        <div className="contact-header relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-medium mb-3 tracking-wide uppercase text-sm">Get In Touch</p>
          <h1 className="font-display text-5xl md:text-6xl font-bold text-white mb-4">
            Contact <span className="gradient-text">Us</span>
          </h1>
          <p className="text-xl text-white/60 max-w-2xl mx-auto">
            Ready to plan your perfect event? Let us know your requirements and we'll make it unforgettable.
          </p>
        </div>
      </div>

      <section ref={sectionRef} className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* ── Left: Contact info ── */}
            <div className="space-y-8">
              <div className="contact-animate">
                <h2 className="text-2xl font-semibold text-white mb-6">Let's Talk</h2>
                <p className="text-white/60 leading-relaxed">
                  We'd love to hear about your event. Whether it's a surprise birthday, a corporate event, photography session, or a full-scale celebration — our team is here to help create magic.
                </p>
              </div>

              <div className="space-y-4 contact-animate">
                {[
                  { Icon: MapPin, label: 'Address', value: '26, 19, Bajanai Koil St, Pallipattu, Tharamani, Chennai, Tamil Nadu 600113' },
                  { Icon: Phone, label: 'Phone', value: `+${PHONE}`, href: `tel:+${PHONE}` },
                  { Icon: Mail, label: 'Email', value: EMAIL_CONTACT, href: `mailto:${EMAIL_CONTACT}` },
                  { Icon: Clock, label: 'Hours', value: 'Mon–Sat: 9:00 AM – 8:00 PM' },
                ].map(({ Icon, label, value, href }) => (
                  <div key={label} className="contact-info-item flex items-start gap-4 glass-card p-4">
                    <div className="w-10 h-10 bg-primary-500/20 rounded-lg flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary-400" />
                    </div>
                    <div>
                      <p className="text-white/50 text-sm">{label}</p>
                      {href ? (
                        <a href={href} className="text-white hover:text-primary-400 transition-colors font-medium">
                          {value}
                        </a>
                      ) : (
                        <p className="text-white font-medium">{value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleWhatsApp}
                className="contact-animate w-full flex items-center justify-center gap-3 py-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                {formSelected.length > 0
                  ? `WhatsApp with ${formSelected.length} service${formSelected.length > 1 ? 's' : ''} pre-filled`
                  : 'Chat on WhatsApp — Quick Response!'}
              </button>
            </div>

            {/* ── Right: Form ── */}
            <div className="contact-animate glass-card p-8">
              {submitted ? (
                <div className="text-center py-12 space-y-4">
                  <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-2xl font-semibold text-white">Inquiry Submitted!</h3>
                  <p className="text-white/60">
                    Thank you! We'll contact you within 24 hours. You can also reach us directly on WhatsApp for a faster response.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="btn-primary px-6 py-2.5 text-sm"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-2xl font-semibold text-white mb-6">Send an Inquiry</h2>

                  {/* Service selection — cascading dropdowns */}
                  {services.length > 0 && (
                    <div className="mb-6 space-y-3">
                      <p className="text-white/50 text-sm">
                        Services you're interested in{' '}
                        <span className="text-white/30">(optional)</span>
                      </p>

                      <div className="grid sm:grid-cols-2 gap-3">
                        {/* Dropdown 1: Category */}
                        <div>
                          <label className="label-text">Category</label>
                          <select
                            value={selectedCategory}
                            onChange={(e) => {
                              setSelectedCategory(e.target.value);
                              setSelectedServiceId('');
                            }}
                            className="input-field"
                          >
                            <option value="">All categories</option>
                            {categories.map((cat) => (
                              <option key={cat} value={cat} className="bg-navy-800 capitalize">
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Dropdown 2: Service filtered by category */}
                        <div>
                          <label className="label-text">Event / Service</label>
                          <select
                            value={selectedServiceId}
                            onChange={(e) => handleServiceSelect(e.target.value)}
                            className="input-field"
                          >
                            <option value="">Select a service</option>
                            {filteredServices.map((s) => (
                              <option key={s.id} value={s.id} className="bg-navy-800">
                                {s.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Selected service preview */}
                      {selectedServiceDetail && (
                        <div className="glass-card p-3 space-y-1">
                          <p className="text-white text-sm font-medium">{selectedServiceDetail.title}</p>
                          {selectedServiceDetail.description && (
                            <p className="text-white/50 text-xs line-clamp-2">{selectedServiceDetail.description}</p>
                          )}
                          {(selectedServiceDetail.pricing ?? []).length > 0 && (
                            <p className="text-primary-400 text-xs">
                              Starting from ₹{Math.min(...(selectedServiceDetail.pricing ?? []).map((p) => p.price)).toLocaleString('en-IN')}
                            </p>
                          )}
                        </div>
                      )}

                      {/* Selected chips */}
                      {formSelected.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {formSelected.map((s) => (
                            <span
                              key={s.id}
                              className="inline-flex items-center gap-1.5 bg-primary-500/20 text-primary-300 text-xs px-2.5 py-1 rounded-full"
                            >
                              {s.title}
                              <button
                                type="button"
                                onClick={() => toggleFormService(s)}
                                className="hover:text-red-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label className="label-text">Your Name *</label>
                        <input
                          name="name"
                          value={values.name}
                          onChange={handleChange}
                          placeholder="Ramesh Kumar"
                          className={`input-field ${errors.name ? 'border-red-500' : ''}`}
                        />
                        {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
                      </div>
                      <div>
                        <label className="label-text">Phone Number *</label>
                        <input
                          name="phone"
                          value={values.phone}
                          onChange={handleChange}
                          placeholder="+91 98765 43210"
                          className={`input-field ${errors.phone ? 'border-red-500' : ''}`}
                        />
                        {errors.phone && <p className="text-red-400 text-xs mt-1">{errors.phone}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="label-text">Email Address *</label>
                      <input
                        name="email"
                        type="email"
                        value={values.email}
                        onChange={handleChange}
                        placeholder="ramesh@example.com"
                        className={`input-field ${errors.email ? 'border-red-500' : ''}`}
                      />
                      {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="label-text">Message *</label>
                      <textarea
                        name="message"
                        value={values.message}
                        onChange={handleChange}
                        rows={5}
                        placeholder="Tell us about your event — date, venue, expected guests, theme, and any special requirements..."
                        className={`input-field resize-none ${errors.message ? 'border-red-500' : ''}`}
                      />
                      {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message}</p>}
                    </div>

                    <Button type="submit" loading={loading} icon={<Send className="w-4 h-4" />} className="w-full">
                      Submit Inquiry
                    </Button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <InquiryBuilder />
      <Footer />
    </div>
  );
};

export default Contact;
