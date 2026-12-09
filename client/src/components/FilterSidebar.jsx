import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Star } from 'lucide-react';

const SUBCATEGORY_LIST = [
  'All',
  'Fresh Vegetables',
  'Fresh Fruits',
  'Leafy Vegetables',
  'Root Vegetables',
  'Seasonal Fruits',
  'Exotic Fruits',
  'Herbs & Seasonings',
  'Cut & Peeled',
];

const PRICE_PRESETS = [
  { label: 'Under ₹50', min: 0, max: 50 },
  { label: '₹50 – ₹100', min: 50, max: 100 },
  { label: '₹100 – ₹250', min: 100, max: 250 },
  { label: '₹250 – ₹500', min: 250, max: 500 },
  { label: 'Above ₹500', min: 500, max: 9999 },
];

const DISCOUNT_OPTIONS = [10, 20, 30, 40];
const PRODUCT_TYPES = ['Fresh', 'Organic', 'Seasonal', 'Imported', 'Local'];

function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="py-3.5 border-b border-[#EBF0EC] last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between text-[13.5px] font-bold text-[#13261B] cursor-pointer"
      >
        <span>{title}</span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#5C6B62]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#5C6B62]" />
        )}
      </button>
      {open && <div className="mt-2.5">{children}</div>}
    </div>
  );
}

export default function FilterSidebar({
  filters,
  subcategoryCounts,
  activeCategory,
  onChangeFilters,
  onClearAll,
}) {
  const toggleProductType = (type) => {
    const current = filters.productTypes || [];
    const next = current.includes(type)
      ? current.filter((t) => t !== type)
      : [...current, type];
    onChangeFilters({ productTypes: next });
  };

  return (
    <aside className="bg-white border border-[#E2E9E4] rounded-2xl p-4 shadow-[0_2px_10px_rgba(13,59,38,0.04)] lg:sticky lg:top-[132px]">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#EBF0EC]">
        <h3 className="font-display text-[15px] font-bold text-[#13261B]">Filters</h3>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-semibold text-[#179948] hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* Subcategory */}
      {activeCategory === 'Fruits & Vegetables' && (
        <FilterSection title="Subcategory">
          <div className="space-y-1.5">
            {SUBCATEGORY_LIST.map((sub) => {
              const checked = filters.subcategory === sub;
              const count = subcategoryCounts[sub];
              return (
                <label
                  key={sub}
                  className="flex items-center justify-between text-[12.5px] text-[#2B3D32] hover:text-[#13261B] cursor-pointer py-0.5"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onChangeFilters({ subcategory: sub })}
                      className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
                    />
                    <span className={checked ? 'font-semibold text-[#13261B]' : ''}>{sub}</span>
                  </span>
                  {sub !== 'All' && count !== undefined && (
                    <span className="text-[11px] text-[#7B8A81]">({count})</span>
                  )}
                </label>
              );
            })}
          </div>
        </FilterSection>
      )}

      {/* Price Range */}
      <FilterSection title="Price Range">
        <div className="px-0.5">
          <input
            type="range"
            min={0}
            max={500}
            step={10}
            value={Math.min(500, filters.maxPrice ?? 500)}
            onChange={(e) => {
              const val = Number(e.target.value);
              onChangeFilters({
                minPrice: 0,
                maxPrice: val >= 500 ? null : val,
              });
            }}
            className="w-full freshzo-range"
          />
          <div className="flex items-center justify-between text-[11.5px] font-semibold text-[#47594E] mt-1.5">
            <span>₹{filters.minPrice ?? 0}</span>
            <span>{filters.maxPrice ? `₹${filters.maxPrice}` : '₹500+'}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-3">
            {PRICE_PRESETS.map((preset) => {
              const active =
                (filters.minPrice ?? 0) === preset.min &&
                (preset.max === 9999
                  ? filters.maxPrice === 9999
                  : filters.maxPrice === preset.max);
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onChangeFilters(
                      active
                        ? { minPrice: null, maxPrice: null }
                        : { minPrice: preset.min, maxPrice: preset.max }
                    )
                  }
                  className={`text-[11px] font-medium py-1.5 px-2 rounded-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EEF8F1] border-[#179948] text-[#136F3A] font-semibold'
                      : 'bg-[#F8FAF9] border-[#E3EAE5] text-[#45574C] hover:border-[#B6D7C1]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </FilterSection>

      {/* Discount */}
      <FilterSection title="Discount">
        <div className="space-y-1.5">
          {DISCOUNT_OPTIONS.map((pct) => {
            const checked = filters.minDiscount === pct;
            return (
              <label
                key={pct}
                className="flex items-center gap-2 text-[12.5px] text-[#2B3D32] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChangeFilters({ minDiscount: checked ? null : pct })
                  }
                  className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
                />
                <span>{pct}% and above</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Product Type */}
      <FilterSection title="Product Type">
        <div className="space-y-1.5">
          {PRODUCT_TYPES.map((type) => {
            const checked = (filters.productTypes || []).includes(type);
            return (
              <label
                key={type}
                className="flex items-center gap-2 text-[12.5px] text-[#2B3D32] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleProductType(type)}
                  className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
                />
                <span>{type}</span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Rating */}
      <FilterSection title="Rating">
        <div className="space-y-1.5">
          {[4, 3].map((stars) => {
            const checked = filters.minRating === stars;
            return (
              <label
                key={stars}
                className="flex items-center gap-2 text-[12.5px] text-[#2B3D32] cursor-pointer py-0.5"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChangeFilters({ minRating: checked ? null : stars })
                  }
                  className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
                />
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                  <span>{stars} & above</span>
                </span>
              </label>
            );
          })}
        </div>
      </FilterSection>

      {/* Availability */}
      <FilterSection title="Availability">
        <div className="space-y-1.5">
          <label className="flex items-center gap-2 text-[12.5px] text-[#2B3D32] cursor-pointer py-0.5">
            <input
              type="checkbox"
              checked={!filters.includeOutOfStock}
              onChange={() => onChangeFilters({ includeOutOfStock: false })}
              className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
            />
            <span>In Stock</span>
          </label>
          <label className="flex items-center gap-2 text-[12.5px] text-[#2B3D32] cursor-pointer py-0.5">
            <input
              type="checkbox"
              checked={Boolean(filters.includeOutOfStock)}
              onChange={(e) =>
                onChangeFilters({ includeOutOfStock: e.target.checked })
              }
              className="w-4 h-4 rounded accent-[#179948] cursor-pointer"
            />
            <span>Include Out of Stock</span>
          </label>
        </div>
      </FilterSection>
    </aside>
  );
}
