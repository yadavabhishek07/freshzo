import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  TrendingUp,
  User,
  Check,
  Smartphone,
  LogOut,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useStore } from '../context/StoreContext';

const POPULAR_SEARCHES = [
  'Tomato',
  'Onion',
  'Mango',
  'Avocado',
  'Milk',
  'Basmati Rice',
  'Spinach',
];

const TOP_CATEGORIES = [
  'Fruits & Vegetables',
  'Dairy & Breakfast',
  'Atta, Rice & Dal',
  'Snacks & Munchies',
  'Beverages',
  'Personal Care',
  'Household',
  'Baby Care',
  'Pet Care',
];

const MORE_CATEGORIES = [
  'Cooking Essentials',
  'Healthy & Organic',
  'All',
];

const CATEGORY_THUMBS = {
  'Fruits & Vegetables': '/images/products/tomato.png',
  'Dairy & Breakfast': '/images/products/milk.png',
  'Atta, Rice & Dal': '/images/products/rice.png',
  'Snacks & Munchies': '/images/products/almonds.png',
  Beverages: '/images/products/coffee.png',
  'Cooking Essentials': '/images/products/oil.png',
  'Healthy & Organic': '/images/products/honey.png',
  'Personal Care': '/images/products/soap.jpg',
  Household: '/images/products/household.jpg',
  'Baby Care': '/images/products/baby-care.jpg',
  'Pet Care': '/images/products/pet-care.jpg',
  All: '/images/products/cut-fruits.png',
};

export default function Navbar({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenLocationModal,
  onOpenAuthModal,
  onOpenWishlistDrawer,
  onOpenCartDrawer,
}) {
  const { user, location, cart, cartStats, updateCartItem, wishlistIds, logout, showToast } = useStore();
  const [allCatOpen, setAllCatOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const searchBoxRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiRequest(`/products?category=All&search=${encodeURIComponent(q)}&limit=5`)
        .then((res) => setSuggestions(res.products || []))
        .catch(() => setSuggestions([]));
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-[0_2px_12px_rgba(13,59,38,0.06)]">
      {/* Top Announcement Bar */}
      <div className="bg-[#0D3B26] text-white text-xs">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <span className="font-medium text-[#E8F5EC]">
              🎉 Get <strong className="text-[#FFD95A]">20% OFF</strong> on your first order | Use Code:{' '}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('FRESH20');
                  showToast('Promo code FRESH20 copied!');
                }}
                className="font-bold underline decoration-[#FFD95A] underline-offset-2 hover:text-[#FFD95A] cursor-pointer"
              >
                FRESH20
              </button>
            </span>
            <span className="hidden md:inline text-white/30">|</span>
            <span className="hidden md:inline text-[#D5E9DC]">Free Delivery on orders above ₹499</span>
            <span className="hidden lg:inline text-white/30">|</span>
            <div className="hidden lg:flex items-center gap-3 text-[#C4E4CE]">
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> Fresh Products
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> Fast Delivery
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 text-[#4ADE80]" /> Easy Returns
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => showToast('Freshzo mobile app available on iOS & Android!')}
            className="shrink-0 flex items-center gap-1.5 text-[#D5E9DC] hover:text-white transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">Download App</span>
            <Smartphone className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="border-b border-[#E7EEE9]">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
          {/* Logo + Location */}
          <div className="flex items-center gap-5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectCategory('Fruits & Vegetables')}
              className="flex items-center gap-2 text-left cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-sm shrink-0 bg-[#0D3B26]">
                <img
                  src="/images/freshzo-logo.jpg"
                  alt="Freshzo logo"
                  className="w-full h-full object-cover scale-[1.18]"
                />
              </div>
              <div>
                <div className="font-display text-2xl font-extrabold tracking-tight text-[#0D3B26] leading-none">
                  Fresh<span className="text-[#179948]">zo</span>
                </div>
                <div className="text-[10.5px] font-medium text-[#5C6B62] tracking-tight mt-0.5">
                  Fresh Groceries. Happier You.
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenLocationModal}
              className="hidden sm:flex items-center gap-2 pl-4 border-l border-[#E4EBE6] text-left hover:opacity-85 transition-opacity cursor-pointer"
            >
              <MapPin className="w-5 h-5 text-[#0D3B26] shrink-0" />
              <div>
                <div className="text-[11px] text-[#68776E] leading-tight">Delivering to</div>
                <div className="text-[13px] font-bold text-[#13261B] flex items-center gap-1 leading-tight">
                  <span>{location}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#5C6B62]" />
                </div>
              </div>
            </button>
          </div>

          {/* Search Bar with Instant Suggestions */}
          <div ref={searchBoxRef} className="relative order-3 lg:order-2 w-full lg:flex-1 lg:max-w-[540px]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchFocused(false);
                onSearchSubmit();
              }}
            >
              <div className="flex items-center bg-[#F4F7F5] border border-[#DCE5DF] rounded-lg overflow-hidden focus-within:border-[#179948] focus-within:bg-white focus-within:shadow-sm transition-all">
                <Search className="w-4 h-4 text-[#6B7A71] ml-3.5 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    onSearchChange(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search for milk, atta, fruits, vegetables..."
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-[#13261B] placeholder:text-[#74837A] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="text-xs text-[#6B7A71] hover:text-[#13261B] px-2 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search groceries"
                  className="bg-[#179948] hover:bg-[#13803C] text-white px-4 py-2.5 transition-colors flex items-center justify-center cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>

            {searchFocused && (
              <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#DCE5DF] rounded-xl shadow-xl z-50 overflow-hidden">
                {!searchQuery.trim() ? (
                  <div className="p-3.5">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-[#5C6B62] flex items-center gap-1.5 mb-2.5">
                      <TrendingUp className="w-3.5 h-3.5 text-[#179948]" /> Popular Searches
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {POPULAR_SEARCHES.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            onSearchChange(term);
                            setSearchFocused(false);
                          }}
                          className="px-3 py-1 rounded-full bg-[#F4F7F5] hover:bg-[#EEF8F1] border border-[#E2E9E4] hover:border-[#179948] text-xs font-medium text-[#13261B] hover:text-[#136F3A] transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : suggestions.length === 0 ? (
                  <div className="p-4 text-xs text-[#68776E] text-center">
                    No instant matches for "{searchQuery}". Press Enter to search all items.
                  </div>
                ) : (
                  <div className="divide-y divide-[#EEF2EF]">
                    {suggestions.map((prod) => {
                      const v = prod.variants[0];
                      const inCart = cart.find(
                        (c) => c.productId === prod._id && c.variantLabel === v.label
                      );
                      const qty = inCart?.quantity || 0;
                      return (
                        <div
                          key={prod._id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#F8FAF9]"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onSearchChange(prod.name);
                              setSearchFocused(false);
                            }}
                            className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                          >
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-10 h-10 object-contain rounded-lg bg-[#F4F7F5] p-1 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#13261B] truncate">
                                {prod.name}
                              </div>
                              <div className="text-[11px] text-[#5C6B62]">
                                {v.label} • <strong className="text-[#13261B]">₹{v.price}</strong>
                              </div>
                            </div>
                          </button>

                          {prod.inStock &&
                            (qty === 0 ? (
                              <button
                                type="button"
                                onClick={() => updateCartItem(prod, v, 1)}
                                className="px-3 py-1 rounded-lg bg-[#179948] hover:bg-[#13803C] text-white text-[11px] font-bold cursor-pointer"
                              >
                                + ADD
                              </button>
                            ) : (
                              <div className="flex items-center gap-1.5 bg-[#179948] text-white rounded-lg px-2 py-1">
                                <button
                                  type="button"
                                  onClick={() => updateCartItem(prod, v, qty - 1)}
                                  className="cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-[11px] font-bold">{qty}</span>
                                <button
                                  type="button"
                                  onClick={() => updateCartItem(prod, v, qty + 1)}
                                  className="cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right User Actions */}
          <div className="order-2 lg:order-3 flex items-center gap-5 shrink-0">
            {user ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenAuthModal}
                  className="flex items-center gap-2 text-left hover:opacity-80 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#EAF6ED] text-[#179948] font-bold flex items-center justify-center text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block">
                    <div className="text-[11px] text-[#68776E] leading-tight">Hello,</div>
                    <div className="text-[13px] font-bold text-[#13261B] leading-tight max-w-[90px] truncate">
                      {user.name}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  title="Sign out"
                  className="p-1.5 text-[#68776E] hover:text-[#E53935] transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="flex items-center gap-2 text-left hover:text-[#179948] transition-colors cursor-pointer"
              >
                <User className="w-5 h-5 text-[#13261B]" />
                <div className="hidden md:block">
                  <div className="text-[12.5px] font-bold text-[#13261B] leading-tight">Login</div>
                  <div className="text-[11px] text-[#5C6B62] leading-tight">Sign Up</div>
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenWishlistDrawer}
              className="relative flex items-center gap-1.5 text-[#13261B] hover:text-[#179948] transition-colors cursor-pointer"
            >
              <Heart className="w-5 h-5" />
              <span className="hidden md:inline text-[13px] font-semibold">Wishlist</span>
              {wishlistIds.length > 0 && (
                <span className="absolute -top-2 left-3 bg-[#179948] text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCartDrawer}
              className="relative flex items-center gap-2.5 text-left group cursor-pointer bg-[#EEF8F1] hover:bg-[#DFF2E5] border border-[#CBE7D4] rounded-xl px-3 py-1.5 transition-all"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-[#136F3A] group-hover:scale-105 transition-transform" />
                {cartStats.count > 0 && (
                  <span className="absolute -top-2.5 -right-2.5 bg-[#E53935] text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center shadow-sm ring-2 ring-white">
                    {cartStats.count}
                  </span>
                )}
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#45574C] leading-tight">My Cart</div>
                <div className="text-[13px] font-extrabold text-[#136F3A] leading-tight">
                  ₹{cartStats.total}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div className="border-b border-[#E7EEE9] bg-white">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-6 h-12 flex items-center gap-4">
          {/* All Categories Button */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setAllCatOpen((v) => !v)}
              className="bg-gradient-to-r from-[#136F3A] to-[#179948] hover:from-[#0F5B2F] hover:to-[#13803C] text-white text-[13px] font-semibold px-3.5 py-2 rounded-lg flex items-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Menu className="w-4 h-4" />
              <span>All Categories</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-90" />
            </button>

            {allCatOpen && (
              <div
                onMouseLeave={() => setAllCatOpen(false)}
                className="absolute left-0 top-full mt-1.5 w-64 bg-white border border-[#DCE5DF] rounded-xl shadow-lg py-2 z-50"
              >
                {[...TOP_CATEGORIES, ...MORE_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      onSelectCategory(cat);
                      setAllCatOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[13px] font-medium flex items-center gap-3 hover:bg-[#EEF8F1] hover:text-[#179948] cursor-pointer ${
                      activeCategory === cat ? 'bg-[#EEF8F1] text-[#179948] font-semibold' : 'text-[#13261B]'
                    }`}
                  >
                    <img
                      src={CATEGORY_THUMBS[cat]}
                      alt={cat}
                      className="w-7 h-7 rounded-md object-cover shrink-0 border border-[#E2E9E4]"
                    />
                    <span className="truncate">{cat === 'All' ? 'All Groceries' : cat}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Horizontal Category Links */}
          <nav className="flex items-center gap-5 overflow-x-auto no-scrollbar text-[13px] font-medium">
            {TOP_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`whitespace-nowrap py-2.5 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-[#179948] text-[#179948] font-bold'
                      : 'border-transparent text-[#2B3D32] hover:text-[#179948]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className="flex items-center gap-1 whitespace-nowrap py-2 text-[#2B3D32] hover:text-[#179948] cursor-pointer"
              >
                <span>More</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {moreOpen && (
                <div
                  onMouseLeave={() => setMoreOpen(false)}
                  className="absolute right-0 top-full mt-1 w-56 bg-white border border-[#DCE5DF] rounded-xl shadow-lg py-1.5 z-50"
                >
                  {MORE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat);
                        setMoreOpen(false);
                      }}
                      className="w-full text-left px-3.5 py-2 text-[13px] text-[#13261B] hover:bg-[#EEF8F1] hover:text-[#179948] flex items-center gap-2.5 cursor-pointer"
                    >
                      <img
                        src={CATEGORY_THUMBS[cat]}
                        alt={cat}
                        className="w-6 h-6 rounded-md object-cover shrink-0 border border-[#E2E9E4]"
                      />
                      <span>{cat === 'All' ? 'Browse All Products' : cat}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
