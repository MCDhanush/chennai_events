import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useContent } from '../../context/ContentContext';

gsap.registerPlugin(ScrollTrigger);

const Footer: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');
  const EMAIL = get('contact_email', import.meta.env.VITE_CONTACT_EMAIL || 'info@chennaievents.com');
  const PHONE = get('contact_phone', import.meta.env.VITE_CONTACT_PHONE || import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');

  const year = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.footer-col',
        { opacity: 0, immediateRender: false, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.6, stagger: 0.09, ease: 'power2.out',
          scrollTrigger: { trigger: footerRef.current, start: 'top bottom', once: true },
        }
      );
      gsap.fromTo(
        '.footer-bottom',
        { opacity: 0, immediateRender: false },
        {
          opacity: 1, duration: 0.5, ease: 'power2.out', delay: 0.35,
          scrollTrigger: { trigger: footerRef.current, start: 'top bottom', once: true },
        }
      );
    }, footerRef);
    return () => ctx.revert();
  }, []);

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=Hello%2C%20I%20am%20interested%20in%20your%20event%20services.`, '_blank');
  };

  return (
    <footer ref={footerRef} className="bg-navy-900 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="footer-col lg:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4 group">
              <img
                src="/logo.jpg"
                alt="Chennai Events"
                className="w-11 h-11 rounded-full object-cover shadow-md shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow"
              />
              <div className="flex flex-col leading-none">
                <span className="font-display text-xl font-extrabold">
                  <span className="text-white">Chennai</span>
                  <span className="text-primary-400 ml-1">Events</span>
                </span>
                <span className="text-[10px] text-white/30 tracking-[3px] uppercase mt-0.5">Premium Experiences</span>
              </div>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-5">
              Transforming your special moments into unforgettable memories across Chennai and Tamil Nadu.
            </p>
            <div className="flex gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4 text-white" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4 text-white" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 bg-white/10 hover:bg-primary-500 rounded-lg flex items-center justify-center transition-colors"
              >
                <Youtube className="w-4 h-4 text-white" />
              </a>
              <button
                onClick={handleWhatsApp}
                className="w-9 h-9 bg-white/10 hover:bg-green-500 rounded-lg flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Services */}
          <div className="footer-col">
            <h3 className="text-white font-semibold mb-4">Services</h3>
            <ul className="space-y-2.5">
              {[
                'Wedding Planning',
                'Corporate Events',
                'Birthday Celebrations',
                'Cultural Programs',
                'Photography',
                'Catering Services',
              ].map((s) => (
                <li key={s}>
                  <Link
                    to="/services"
                    className="text-white/50 hover:text-primary-400 text-sm transition-colors"
                  >
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="footer-col">
            <h3 className="text-white font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2.5">
              {[
                { label: 'Home', href: '/' },
                { label: 'Services', href: '/services' },
                { label: 'Contact Us', href: '/contact' },
                { label: 'Admin Panel', href: '/admin' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="text-white/50 hover:text-primary-400 text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="footer-col">
            <h3 className="text-white font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-white/50">
                <MapPin className="w-4 h-4 text-primary-400 mt-0.5 shrink-0" />
                <span>26, 19, Bajanai Koil St, Pallipattu, Tharamani, Chennai, Tamil Nadu 600113</span>
              </li>
              <li>
                <a
                  href={`tel:+${PHONE}`}
                  className="flex items-center gap-3 text-sm text-white/50 hover:text-primary-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-primary-400 shrink-0" />
                  <span>+{PHONE}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${EMAIL}`}
                  className="flex items-center gap-3 text-sm text-white/50 hover:text-primary-400 transition-colors"
                >
                  <Mail className="w-4 h-4 text-primary-400 shrink-0" />
                  <span>{EMAIL}</span>
                </a>
              </li>
            </ul>

            <button
              onClick={handleWhatsApp}
              className="mt-5 w-full bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat on WhatsApp
            </button>
          </div>
        </div>

        {/* Bottom */}
        <div className="footer-bottom mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/30">
          <p>© {year} Chennai Events. All rights reserved.</p>
          <p>Built with passion for extraordinary experiences.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
