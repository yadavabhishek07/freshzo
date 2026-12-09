import React, { useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Headphones,
  Leaf,
  MapPin,
  Phone,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useStore } from '../context/StoreContext';

const CROSS_CATEGORIES = [
  {
    title: 'Dairy & Breakfast',
    subtitle: 'Milk, bread & eggs',
    bg: 'bg-[#EEF4F8] border-[#DCE7EF]',
    image: '/images/promo-dairy.png',
    category: 'Dairy & Breakfast',
  },
  {
    title: 'Cooking Essentials',
    subtitle: 'Oil, masala & spices',
    bg: 'bg-[#FAF0EC] border-[#F0DDD6]',
    image: '/images/promo-cooking.png',
    category: 'Cooking Essentials',
  },
  {
    title: 'Atta, Rice & Dal',
    subtitle: 'Everyday staples',
    bg: 'bg-[#F9F4E8] border-[#EDE3CE]',
    image: '/images/promo-staples.png',
    category: 'Atta, Rice & Dal',
  },
  {
    title: 'Healthy & Organic',
    subtitle: 'Better everyday choices',
    bg: 'bg-[#EAF6ED] border-[#D3EBD9]',
    image: '/images/promo-organic.png',
    category: 'Healthy & Organic',
  },
];

const TRUST_ITEMS = [
  {
    icon: Leaf,
    title: 'Freshness First',
    desc: 'Quality products for every order.',
  },
  {
    icon: Zap,
    title: 'Fast & Reliable',
    desc: 'Delivered in 30–60 mins.',
  },
  {
    icon: BadgePercent,
    title: 'Fair Prices',
    desc: 'Great prices, everyday.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payments',
    desc: '100% safe & secure.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    desc: "We're here to help.",
  },
];

export default function ExploreAndFooter({ onSelectCategory, onOpenTrackOrder }) {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast(res.message);
      setEmail('');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* You may also explore */}
      <section className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-8 pb-10">
        <h2 className="font-display text-lg font-bold text-[#13261B] mb-4">
          You may also explore
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CROSS_CATEGORIES.map((item) => (
            <div
              key={item.title}
              className={`${item.bg} border rounded-2xl p-4 flex items-center justify-between gap-3 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(13,59,38,0.08)] transition-all duration-200 group`}
            >
              <div className="flex flex-col justify-between h-full">
                <div>
                  <h3 className="font-display text-[15px] font-bold text-[#13261B]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#55665C] mt-0.5">{item.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(item.category);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mt-4 bg-gradient-to-r from-[#178B43] to-[#137438] hover:from-[#127236] hover:to-[#0F5D2B] text-white text-[11.5px] font-bold px-3.5 py-1.5 rounded-lg inline-flex items-center gap-1.5 w-fit shadow-xs transition-all cursor-pointer"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <img
                src={item.image}
                alt={item.title}
                className="w-24 h-20 object-contain drop-shadow-[0_4px_8px_rgba(13,59,38,0.12)] group-hover:scale-108 transition-transform duration-200 shrink-0"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Value Proposition Trust Strip */}
      <section className="bg-white border-t border-b border-[#E5ECE7]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
          {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EAF6ED] to-[#D5EEDF] text-[#136F3A] ring-4 ring-[#EAF6ED]/60 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[13px] font-bold text-[#13261B]">{title}</div>
                <div className="text-[11.5px] text-[#5C6B62] leading-snug">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Deep Forest Green Footer */}
      <footer className="bg-[#0D3B26] text-white pt-10 pb-6">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-8 pb-8 border-b border-white/15">
            {/* Brand Column */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 shadow-xs bg-[#0D3B26]">
                  <img
                    src="/images/freshzo-logo.jpg"
                    alt="Freshzo logo"
                    className="w-full h-full object-cover scale-[1.18]"
                  />
                </div>
                <span className="font-display text-2xl font-extrabold tracking-tight text-white">
                  Fresh<span className="text-[#7EE895]">zo</span>
                </span>
              </div>
              <div className="text-[11px] text-[#A8D5B9] font-medium mt-1">
                Fresh Groceries. Happier You.
              </div>
              <p className="text-xs text-[#CBE2D4] mt-3 leading-relaxed">
                Freshzo makes everyday grocery shopping simple, fresh and convenient.
              </p>
              <div className="mt-3 space-y-1.5 text-xs text-[#D5E9DC]">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#7EE895] shrink-0 mt-0.5" />
                  <span>Indira Nagar, Lucknow, Uttar Pradesh</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#7EE895] shrink-0" />
                  <a
                    href="tel:7860291285"
                    className="hover:text-white font-semibold"
                  >
                    +91 7860291285
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-2.5 mt-4">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Freshzo on Instagram"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow Freshzo on Instagram!');
                  }}
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[#E8F5EC] hover:bg-white hover:text-[#E1306C] transition-all cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Freshzo on Facebook"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Follow Freshzo on Facebook!');
                  }}
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[#E8F5EC] hover:bg-white hover:text-[#1877F2] transition-all cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Freshzo on YouTube"
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Subscribe to Freshzo on YouTube!');
                  }}
                  className="w-8 h-8 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-[#E8F5EC] hover:bg-white hover:text-[#FF0000] transition-all cursor-pointer"
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Freshzo Links */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Freshzo</h4>
              <ul className="space-y-2 text-xs text-[#C4DDD0]">
                {['About Us', 'Careers', 'Contact Us', 'Blog'].map((link) => (
                  <li key={link}>
                    <button
                      type="button"
                      onClick={() => {
                        if (link === 'About Us' || link === 'Contact Us') {
                          setAboutOpen(true);
                        } else {
                          showToast(`${link} — Freshzo Info`);
                        }
                      }}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Help */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Customer Help</h4>
              <ul className="space-y-2 text-xs text-[#C4DDD0]">
                <li>
                  <button
                    type="button"
                    onClick={() => showToast('24/7 Freshzo Care: +91 7860291285')}
                    className="hover:text-white cursor-pointer"
                  >
                    Help & Support
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => showToast('Orders arrive within 30–45 minutes.')}
                    className="hover:text-white cursor-pointer"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenTrackOrder}
                    className="hover:text-white text-[#7EE895] font-semibold cursor-pointer"
                  >
                    Track Order
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => showToast('Instant doorstep returns for fresh produce.')}
                    className="hover:text-white cursor-pointer"
                  >
                    Returns & Refunds
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => showToast('Free cancellation before dispatch.')}
                    className="hover:text-white cursor-pointer"
                  >
                    Cancellation Policy
                  </button>
                </li>
              </ul>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Categories</h4>
              <ul className="space-y-2 text-xs text-[#C4DDD0]">
                {[
                  { label: 'Fruits & Vegetables', cat: 'Fruits & Vegetables' },
                  { label: 'Dairy & Breakfast', cat: 'Dairy & Breakfast' },
                  { label: 'Grocery', cat: 'Atta, Rice & Dal' },
                  { label: 'Snacks', cat: 'Snacks & Munchies' },
                  { label: 'Beverages', cat: 'Beverages' },
                  { label: 'Cooking Essentials', cat: 'Cooking Essentials' },
                ].map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(item.cat);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-sm font-bold text-white mb-3">Legal</h4>
              <ul className="space-y-2 text-xs text-[#C4DDD0]">
                {[
                  'Terms & Conditions',
                  'Privacy Policy',
                  'Refund Policy',
                  'Shipping/Delivery Policy',
                ].map((link) => (
                  <li key={link}>
                    <button
                      type="button"
                      onClick={() => showToast(`${link} viewed`)}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-sm font-bold text-white mb-2">
                Subscribe to our Newsletter
              </h4>
              <p className="text-xs text-[#C4DDD0] mb-3">
                Get the latest offers and updates.
              </p>
              <form onSubmit={handleSubscribe} className="flex items-stretch rounded-lg overflow-hidden">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full bg-white text-[#13261B] text-xs px-3 py-2.5 placeholder:text-[#7B8A81] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  aria-label="Subscribe"
                  className="bg-[#179948] hover:bg-[#13803C] text-white px-3.5 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Bottom Copyright & Payment Badges */}
          <div className="pt-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B7D4C3]">
            <div>© 2026 Freshzo. All rights reserved.</div>
            <div className="flex items-center gap-2">
              <span className="text-[#D5E9DC] mr-1">We accept</span>
              {['Razorpay', 'COD'].map((method) => (
                <span
                  key={method}
                  className="bg-white text-[#0D3B26] font-extrabold text-[10px] px-2.5 py-1 rounded shadow-xs"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* About & Contact Modal */}
      {aboutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E2E9E4]">
            <div className="flex items-center justify-between pb-3 border-b border-[#EBF0EC]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-[#0D3B26]">
                  <img
                    src="/images/freshzo-logo.jpg"
                    alt="Freshzo logo"
                    className="w-full h-full object-cover scale-[1.18]"
                  />
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#13261B]">
                  About Freshzo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setAboutOpen(false)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5 text-[#5C6B62]" />
              </button>
            </div>

            <p className="text-xs text-[#45574C] mt-4 leading-relaxed">
              Freshzo — <strong>Fresh Groceries. Happier You.</strong> We deliver handpicked
              farm-fresh fruits, vegetables, dairy, and everyday staples to your doorstep in
              30–45 minutes.
            </p>

            <div className="mt-4 bg-[#F7F9F8] border border-[#DCE5DF] rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#179948] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#13261B]">Store & Office Address</div>
                  <div className="text-[#45574C] mt-0.5">
                    Indira Nagar, Lucknow, Uttar Pradesh
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#179948] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-[#13261B]">Contact Number</div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <a
                      href="tel:7860291285"
                      className="font-bold text-[#179948] hover:underline"
                    >
                      +91 7860291285
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText('7860291285');
                        showToast('Contact number 7860291285 copied!');
                      }}
                      className="text-[11px] font-semibold text-[#136F3A] bg-[#EEF8F1] px-2 py-0.5 rounded cursor-pointer"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAboutOpen(false)}
              className="mt-5 w-full py-2.5 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white text-xs font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
