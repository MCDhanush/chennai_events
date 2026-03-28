import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, ChevronUp, ChevronDown, MessageCircle, Mail, ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { useServiceSelection } from '../../context/ServiceSelectionContext';
import { useContent } from '../../context/ContentContext';

const InquiryBuilder: React.FC = () => {
  const { get } = useContent();
  const WHATSAPP = get('whatsapp_number', import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210');
  const EMAIL = get('contact_email', import.meta.env.VITE_CONTACT_EMAIL || 'info@chennaievents.com');

  const { selectedServices, removeService, clearSelection, count } = useServiceSelection();
  const [expanded, setExpanded] = useState(false);
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);

  // Animate badge on count change
  useEffect(() => {
    if (count > 0 && badgeRef.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1.5 },
        { scale: 1, duration: 0.4, ease: 'back.out(2)' }
      );
    }
  }, [count]);

  // Slide panel in/out
  useEffect(() => {
    if (!panelRef.current) return;
    if (count === 0) {
      gsap.to(panelRef.current, { y: 120, opacity: 0, duration: 0.3, ease: 'power2.in' });
      setExpanded(false);
    } else {
      gsap.to(panelRef.current, { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.2)' });
    }
  }, [count]);

  const buildWhatsAppMessage = () => {
    const serviceList = selectedServices.map((s) => `• ${s.title} (${s.category})`).join('\n');
    return encodeURIComponent(
      `Hi Chennai Events! 👋\n\nI'm interested in the following services:\n\n${serviceList}\n\nCould you please share more details and pricing? Thank you!`
    );
  };

  const handleWhatsApp = () => {
    window.open(`https://wa.me/${WHATSAPP}?text=${buildWhatsAppMessage()}`, '_blank');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Event Inquiry – ${selectedServices.map((s) => s.title).join(', ')}`);
    const body = encodeURIComponent(
      `Hello Chennai Events,\n\nI am interested in the following services:\n\n${selectedServices
        .map((s) => `• ${s.title} (${s.category})`)
        .join('\n')}\n\nPlease share details and pricing.\n\nThank you.`
    );
    window.open(`mailto:${EMAIL}?subject=${subject}&body=${body}`);
  };

  const handleBuildInquiry = () => {
    navigate('/contact', { state: { selectedServices } });
    setExpanded(false);
  };

  if (count === 0) return null;

  return (
    <div
      ref={panelRef}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4"
      style={{ opacity: 0, transform: 'translateX(-50%) translateY(120px)' }}
    >
      <div className="bg-navy-800 border border-primary-500/30 rounded-2xl shadow-2xl shadow-primary-500/20 overflow-hidden">
        {/* Header bar */}
        <button
          onClick={() => setExpanded((e) => !e)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-navy-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag className="w-5 h-5 text-primary-400" />
              <div
                ref={badgeRef}
                className="absolute -top-2 -right-2 w-4 h-4 bg-primary-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
              >
                {count}
              </div>
            </div>
            <span className="text-white font-semibold text-sm">
              {count} Service{count > 1 ? 's' : ''} Selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/40 text-xs">Build inquiry</span>
            {expanded ? (
              <ChevronDown className="w-4 h-4 text-white/50" />
            ) : (
              <ChevronUp className="w-4 h-4 text-white/50" />
            )}
          </div>
        </button>

        {/* Expanded content */}
        {expanded && (
          <div className="border-t border-white/10">
            {/* Selected services list */}
            <div className="px-4 py-3 max-h-48 overflow-y-auto space-y-2">
              {selectedServices.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-3 bg-navy-700/50 rounded-xl px-3 py-2"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {s.image && (
                      <img
                        src={s.image}
                        alt={s.title}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-white text-sm font-medium truncate">{s.title}</p>
                      <p className="text-white/40 text-xs capitalize">{s.category}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeService(s.id)}
                    className="shrink-0 p-1 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-white/50 hover:text-red-400" />
                  </button>
                </div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="px-4 pb-4 pt-2 space-y-2">
              <button
                onClick={handleBuildInquiry}
                className="w-full flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl transition-colors text-sm"
              >
                <ArrowRight className="w-4 h-4" />
                Send Full Inquiry Form
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleWhatsApp}
                  className="flex items-center justify-center gap-2 py-2.5 bg-green-600/20 hover:bg-green-600/30 text-green-400 font-medium rounded-xl transition-colors text-sm border border-green-500/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </button>
                <button
                  onClick={handleEmail}
                  className="flex items-center justify-center gap-2 py-2.5 bg-navy-700/50 hover:bg-navy-600/50 text-white/70 font-medium rounded-xl transition-colors text-sm border border-white/10"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </button>
              </div>
              <button
                onClick={clearSelection}
                className="w-full text-center text-xs text-white/30 hover:text-white/50 py-1 transition-colors"
              >
                Clear all selections
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InquiryBuilder;
