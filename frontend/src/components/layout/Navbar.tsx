import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useContent } from '../../context/ContentContext';
import gsap from 'gsap';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact' },
];

const Navbar: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const navRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [location]);

  // Logo entrance
  useEffect(() => {
    if (logoRef.current) {
      gsap.fromTo(
        logoRef.current,
        { opacity: 0, x: -20 },
        { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', delay: 0.3 }
      );
    }
    if (navRef.current) {
      gsap.fromTo(
        '.nav-item-anim',
        { opacity: 0, y: -10 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.08, ease: 'power2.out', delay: 0.5 }
      );
    }
  }, []);

  // Logo hover pulse
  const handleLogoHover = () => {
    if (logoRef.current) {
      gsap.to(logoRef.current.querySelector('img'), {
        scale: 1.08,
        duration: 0.25,
        ease: 'power2.out',
      });
    }
  };
  const handleLogoLeave = () => {
    if (logoRef.current) {
      gsap.to(logoRef.current.querySelector('img'), {
        scale: 1,
        duration: 0.3,
        ease: 'elastic.out(1,0.5)',
      });
    }
  };

  return (
    <nav
      ref={navRef}
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-navy-900/95 backdrop-blur-xl shadow-2xl shadow-black/30 border-b border-white/5'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo */}
          <Link
            ref={logoRef}
            to="/"
            className="flex items-center gap-3 group"
            onMouseEnter={handleLogoHover}
            onMouseLeave={handleLogoLeave}
          >
            <img
              src="/logo.jpg"
              alt="Chennai Events Logo"
              className="w-11 h-11 rounded-full shadow-lg shadow-primary-500/20 transition-shadow group-hover:shadow-primary-500/40 object-cover"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-extrabold tracking-wide">
                <span className="text-white">Chennai</span>
                <span className="text-primary-400 ml-1">Events</span>
              </span>
              <span className="text-[10px] text-white/35 tracking-[3px] uppercase mt-0.5">Premium Experiences</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`nav-item-anim nav-link pb-1 text-sm font-medium ${
                  location.pathname === link.href ? 'text-white after:w-full' : ''
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* WhatsApp quick link */}
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hi! I want to inquire about your event services.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-item-anim flex items-center gap-1.5 text-green-400 hover:text-green-300 text-sm font-medium transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>

            {isAuthenticated && (
              <Link
                to="/admin/dashboard"
                className="nav-item-anim flex items-center gap-1.5 text-accent hover:text-yellow-300 text-sm font-medium transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
            )}

            <Link to="/contact" className="nav-item-anim btn-primary py-2 px-5 text-sm">
              Get Quote
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white/80 hover:text-white p-2 transition-colors"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-navy-900/98 backdrop-blur-xl border-t border-white/10 px-4 py-5 flex flex-col gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`flex items-center px-4 py-3 rounded-xl font-medium transition-colors ${
                location.pathname === link.href
                  ? 'bg-primary-500/20 text-primary-400'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.label}
            </Link>
          ))}
          {isAuthenticated && (
            <Link
              to="/admin/dashboard"
              className="flex items-center gap-2 px-4 py-3 text-accent hover:bg-accent/10 rounded-xl font-medium transition-colors"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Dashboard
            </Link>
          )}
          <a
            href={`https://wa.me/${WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-3 text-green-400 hover:bg-green-500/10 rounded-xl font-medium transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Us
          </a>
          <Link to="/contact" className="mt-2 btn-primary text-sm w-full text-center">
            Get Free Quote
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
