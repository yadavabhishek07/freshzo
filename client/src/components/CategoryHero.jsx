import React, { useRef } from 'react';
import { Bike, ChevronRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const EXPLORE_SUBCATEGORIES = [
  { name: 'All', label: 'All', image: '/images/products/cut-fruits.png' },
  { name: 'Fresh Vegetables', label: 'Fresh Vegetables', image: '/images/products/tomato.png' },
  { name: 'Fresh Fruits', label: 'Fresh Fruits', image: '/images/products/banana.png' },
  { name: 'Leafy Vegetables', label: 'Leafy Vegetables', image: '/images/products/spinach.png' },
  { name: 'Root Vegetables', label: 'Root Vegetables', image: '/images/products/potato.png' },
  { name: 'Seasonal Fruits', label: 'Seasonal Fruits', image: '/images/products/mango.png' },
  { name: 'Exotic Fruits', label: 'Exotic Fruits', image: '/images/products/avocado.png' },
  { name: 'Herbs & Seasonings', label: 'Herbs & Seasonings', image: '/images/products/coriander.png' },
  { name: 'Cut & Peeled', label: 'Cut & Peeled', image: '/images/products/apple.png' },
];

const ALL_CATEGORY_TILES = [
  { name: 'Fruits & Vegetables', image: '/images/products/tomato.png' },
  { name: 'Dairy & Breakfast', image: '/images/products/milk.png' },
  { name: 'Atta, Rice & Dal', image: '/images/products/rice.png' },
  { name: 'Snacks & Munchies', image: '/images/products/almonds.png' },
  { name: 'Beverages', image: '/images/products/coffee.png' },
  { name: 'Personal Care', image: '/images/products/soap.jpg' },
  { name: 'Household', image: '/images/products/household.jpg' },
  { name: 'Baby Care', image: '/images/products/baby-care.jpg' },
  { name: 'Pet Care', image: '/images/products/pet-care.jpg' },
  { name: 'Cooking Essentials', image: '/images/products/oil.png' },
  { name: 'Healthy & Organic', image: '/images/products/honey.png' },
];

export default function CategoryHero({
  activeCategory,
  activeSubcategory,
  onSelectCategory,
  onSelectSubcategory,
  onOpenLocationModal,
}) {
  const { location } = useStore();
  const scrollRef = useRef(null);

  const categoryTitle = activeCategory === 'All' ? 'All Fresh Groceries' : activeCategory;
  const isFruitsVeg = activeCategory === 'Fruits & Vegetables';

  return (
    <section className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-4 pb-2">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-[#617067] mb-2">
        <button
          type="button"
          onClick={() => {
            onSelectCategory('Fruits & Vegetables');
            onSelectSubcategory('All');
          }}
          className="hover:text-[#179948] cursor-pointer"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#8A9990]" />
        <span className="font-medium text-[#13261B]">{categoryTitle}</span>
        {activeSubcategory !== 'All' && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-[#8A9990]" />
            <span className="font-medium text-[#179948]">{activeSubcategory}</span>
          </>
        )}
      </div>

      {/* Title + Delivery ETA Pill */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-[32px] font-extrabold text-[#13261B] tracking-tight leading-tight">
            {categoryTitle}
          </h1>
          <p className="text-sm text-[#5C6B62] mt-1">
            {isFruitsVeg
              ? 'Fresh, handpicked fruits and vegetables delivered to your doorstep.'
              : `Handpicked ${categoryTitle.toLowerCase()} essentials delivered fresh from local stores.`}
          </p>
        </div>

        <div className="bg-gradient-to-r from-[#EAF6ED] to-[#F2FAF4] border border-[#CBE6D3] rounded-2xl px-4 py-2.5 flex items-center gap-3 self-start md:self-auto shrink-0 shadow-xs">
          <div className="w-10 h-10 rounded-full bg-white shadow-xs flex items-center justify-center text-[#179948]">
            <Bike className="w-5 h-5" />
          </div>
          <div className="text-xs leading-snug">
            <div className="text-[#45574C] flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#179948] animate-pulse" />
              <span>
                Delivery to <strong className="text-[#13261B]">{location}</strong>
              </span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5">
              <span className="font-bold text-[#13261B] text-[13px]">in 30 – 45 mins</span>
              <button
                type="button"
                onClick={onOpenLocationModal}
                className="font-semibold text-[#179948] hover:underline cursor-pointer"
              >
                Change
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Explore Fruits & Vegetables (matches screenshot directly) or All Categories when browsing other tabs */}
      {isFruitsVeg ? (
        <div className="mb-4">
          <h2 className="font-display text-[17px] font-bold text-[#13261B] mb-3">
            Explore Fruits & Vegetables
          </h2>
          <div className="relative flex items-center">
            <div
              ref={scrollRef}
              className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1 pr-10 w-full"
            >
              {EXPLORE_SUBCATEGORIES.map((sub) => {
                const isActive = activeSubcategory === sub.name;
                return (
                  <button
                    key={sub.name}
                    type="button"
                    onClick={() => onSelectSubcategory(sub.name)}
                    className={`shrink-0 w-[124px] sm:w-[132px] rounded-2xl border p-2.5 flex flex-col items-center justify-between transition-all duration-200 cursor-pointer group ${
                      isActive
                        ? 'bg-[#EEF8F1] border-[#179948] ring-2 ring-[#179948]/20 shadow-sm'
                        : 'bg-white border-[#E2E9E4] hover:border-[#9FD3B1] hover:-translate-y-0.5 hover:shadow-sm'
                    }`}
                  >
                    <div className="w-full h-14 rounded-xl bg-gradient-to-b from-[#FAFDFB] to-[#F2F8F4] flex items-center justify-center overflow-hidden p-1">
                      <img
                        src={sub.image}
                        alt={sub.label}
                        className="max-h-12 w-auto object-contain drop-shadow-[0_3px_6px_rgba(13,59,38,0.12)] group-hover:scale-108 transition-transform duration-200"
                      />
                    </div>
                    <span
                      className={`text-[11.5px] font-semibold text-center leading-tight mt-1.5 ${
                        isActive ? 'text-[#136F3A]' : 'text-[#24362B]'
                      }`}
                    >
                      {sub.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' })}
              aria-label="Scroll subcategories right"
              className="hidden sm:flex absolute right-0 w-8 h-8 rounded-full bg-white border border-[#DCE5DF] shadow-sm items-center justify-center text-[#13261B] hover:border-[#179948] hover:text-[#179948] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-4">
          <h2 className="font-display text-[17px] font-bold text-[#13261B] mb-3">
            Explore Store Categories
          </h2>
          <div className="relative flex items-center">
            <div
              ref={scrollRef}
              className="flex items-stretch gap-3 overflow-x-auto no-scrollbar pb-1 pr-10 w-full"
            >
              {ALL_CATEGORY_TILES.map((cat) => {
                const isActive = activeCategory === cat.name;
                const isPng = cat.image.endsWith('.png');
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => onSelectCategory(cat.name)}
                    className={`shrink-0 w-[124px] sm:w-[132px] rounded-xl border p-2.5 flex flex-col items-center justify-between transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#EEF8F1] border-[#179948] ring-1 ring-[#179948]/30 shadow-xs'
                        : 'bg-white border-[#E2E9E4] hover:border-[#B6D7C1] hover:bg-[#FAFDFB]'
                    }`}
                  >
                    <div className="w-full h-14 flex items-center justify-center overflow-hidden rounded-lg">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className={isPng ? 'max-h-14 w-auto object-contain' : 'w-full h-full object-cover'}
                      />
                    </div>
                    <span
                      className={`text-[11.5px] font-semibold text-center leading-tight mt-1.5 ${
                        isActive ? 'text-[#136F3A]' : 'text-[#24362B]'
                      }`}
                    >
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => scrollRef.current?.scrollBy({ left: 260, behavior: 'smooth' })}
              aria-label="Scroll categories right"
              className="hidden sm:flex absolute right-0 w-8 h-8 rounded-full bg-white border border-[#DCE5DF] shadow-sm items-center justify-center text-[#13261B] hover:border-[#179948] hover:text-[#179948] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
