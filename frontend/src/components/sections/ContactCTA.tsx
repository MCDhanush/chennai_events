import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Mail, Phone } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useContent } from '../../context/ContentContext';

gsap.registerPlugin(ScrollTrigger);

const ContactCTA: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');
  const EMAIL = get('contact_email', import.meta.env.VITE_CONTACT_EMAIL || 'info@chennaievents.com');
  const PHONE = get('contact_phone', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.cta-element',
        { opacity: 0, immediateRender: false, y: 24 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
          scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', once: true } }
      );
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 bg-navy-900 border-t border-white/[0.06]">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12">

        {/* Main CTA block */}
        <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-10 sm:p-14 text-center mb-8">
          <p className="cta-element text-primary-400 text-sm font-medium uppercase tracking-widest mb-4">
            Let's Work Together
          </p>
          <h2 className="cta-element font-display text-4xl sm:text-5xl font-bold text-white mb-5 leading-tight">
            Ready to Plan Your <br className="hidden sm:block" />
            Perfect Event?
          </h2>
          <p className="cta-element text-white/50 text-lg max-w-xl mx-auto mb-10 leading-relaxed">
            Talk to our specialists today. We'll design and execute the
            perfect celebration — on time, on budget, beyond expectations.
          </p>
          <div className="cta-element flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-primary-500 hover:bg-primary-400 text-white font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary-500/30">
              Plan My Event
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hi! I'd like to discuss an event.")}`}
              target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-white/15 hover:border-green-500/40 text-white/70 hover:text-green-400 font-semibold rounded-xl transition-all duration-200 hover:-translate-y-0.5">
              <MessageCircle className="w-4 h-4" />
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Contact info row */}
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { Icon: MessageCircle, label: 'WhatsApp', value: 'Quick response guaranteed', href: `https://wa.me/${WHATSAPP}` },
            { Icon: Mail,          label: 'Email',    value: EMAIL,                       href: `mailto:${EMAIL}` },
            { Icon: Phone,         label: 'Call',     value: `+${PHONE}`,                 href: `tel:+${PHONE}` },
          ].map(({ Icon, label, value, href }) => (
            <a key={label} href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="cta-element flex items-center gap-4 p-5 rounded-xl border border-white/[0.07] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04] transition-all duration-200">
              <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary-400" />
              </div>
              <div className="min-w-0">
                <p className="text-white text-sm font-semibold">{label}</p>
                <p className="text-white/40 text-xs truncate mt-0.5">{value}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;
