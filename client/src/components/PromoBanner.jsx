import React from 'react';
import { ArrowRight, Leaf, ShieldCheck, Sparkles } from 'lucide-react';

export default function PromoBanner({ onShopFreshDeals }) {
  return (
    <div
      className="relative rounded-2xl border border-[#C6E4CE] overflow-hidden px-5 sm:px-7 py-5 mb-4 flex flex-col lg:flex-row items-center justify-between gap-4 shadow-[0_6px_24px_rgba(23,153,72,0.08)]"
      style={{
        background: 'linear-gradient(125deg, #F1FAF4 0%, #DCF1E1 58%, #C6E8CF 100%)',
      }}
    >
      {/* Subtle decorative radial glow */}
      <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#179948]/10 blur-2xl" />
      <div className="pointer-events-none absolute left-1/3 -bottom-10 w-40 h-40 rounded-full bg-[#7EE895]/20 blur-xl" />
      {/* Left Copy + Badges */}
      <div className="flex-1 z-10">
        <h2 className="font-display text-xl sm:text-[26px] font-extrabold text-[#12291C] tracking-tight leading-tight">
          Freshness you can taste.
        </h2>
        <p className="text-[13px] text-[#3F5749] mt-1 max-w-md">
          Handpicked fruits & vegetables, delivered fresh to your home.
        </p>

        <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-semibold text-[#1E3B2B]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-white/85 flex items-center justify-center text-[#179948]">
              <Leaf className="w-3.5 h-3.5" />
            </span>
            Farm Fresh
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-white/85 flex items-center justify-center text-[#179948]">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            Chemical Free
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-white/85 flex items-center justify-center text-[#179948]">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
            Rich in Nutrition
          </span>
        </div>
      </div>

      {/* Center Offer Callout & CTA */}
      <div className="flex flex-col items-center gap-2 z-10 shrink-0">
        <div className="bg-gradient-to-b from-[#FFF9F2] to-[#FFEFDF] border border-[#F6D5B6] rounded-2xl px-5 py-2 shadow-sm text-center">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#6A4C32] leading-tight">
            Up to
          </div>
          <div className="text-xl font-extrabold text-[#E0532C] leading-tight">30% OFF</div>
        </div>
        <button
          type="button"
          onClick={onShopFreshDeals}
          className="bg-gradient-to-r from-[#178B43] to-[#137438] hover:from-[#127236] hover:to-[#0F5D2B] text-white text-xs font-bold px-4.5 py-2.5 rounded-xl inline-flex items-center gap-1.5 shadow-sm hover:shadow-md active:scale-[0.98] transition-all cursor-pointer"
        >
          <span>Shop Fresh Deals</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Right Transparent Produce Cluster + Script Tag */}
      <div className="relative flex items-center shrink-0">
        <div className="relative w-56 sm:w-64 h-32 flex items-end justify-center select-none">
          <img
            src="/images/promo-organic.png"
            alt="Fresh lettuce"
            className="absolute left-3 bottom-7 w-24 h-24 object-contain drop-shadow-sm"
          />
          <img
            src="/images/products/broccoli.png"
            alt="Fresh broccoli"
            className="absolute left-14 bottom-6 w-22 h-22 object-contain drop-shadow-sm"
          />
          <img
            src="/images/products/capsicum.png"
            alt="Fresh capsicum"
            className="absolute right-8 bottom-7 w-20 h-20 object-contain drop-shadow-sm"
          />
          <img
            src="/images/products/tomato.png"
            alt="Fresh tomatoes"
            className="absolute left-16 bottom-3 w-24 h-24 object-contain drop-shadow-md z-10"
          />
          <img
            src="/images/products/carrot.png"
            alt="Fresh carrots"
            className="absolute right-2 bottom-2 w-24 h-24 object-contain drop-shadow-md z-10"
          />
          {/* Subtle wooden crate slat bar at bottom */}
          <div className="w-48 h-7 rounded-md bg-gradient-to-b from-[#DFAB72] to-[#C2864B] border border-[#A86F38]/50 shadow-sm z-20 flex items-center justify-around px-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7E4C20]/60" />
            <span className="w-24 h-1 rounded-full bg-[#F2C999]/60" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#7E4C20]/60" />
          </div>
        </div>
        <div
          className="hidden xl:block ml-1 text-[#165933] leading-tight select-none"
          style={{ fontFamily: 'var(--font-script)' }}
        >
          <div className="text-lg font-bold">Good Food</div>
          <div className="text-lg font-bold">Brighter Days</div>
        </div>
      </div>
    </div>
  );
}
