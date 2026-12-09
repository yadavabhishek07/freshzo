import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, CheckCircle2, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from './api';
import { useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import CategoryHero from './components/CategoryHero';
import FilterSidebar from './components/FilterSidebar';
import PromoBanner from './components/PromoBanner';
import ProductCard from './components/ProductCard';
import ExploreAndFooter from './components/ExploreAndFooter';
import CartDrawer from './components/CartDrawer';
import {
  AuthModal,
  LocationModal,
  ProductDetailModal,
  TrackOrderModal,
  WishlistDrawer,
} from './components/Modals';

const QUICK_FILTERS = [
  'All',
  'Fresh Today',
  'Under ₹99',
  '20%+ OFF',
  'Organic',
  'Bestsellers',
  'In Stock',
];

const INITIAL_FILTERS = {
  subcategory: 'All',
  minPrice: null,
  maxPrice: null,
  minDiscount: null,
  productTypes: [],
  minRating: null,
  includeOutOfStock: false,
  quickFilter: 'All',
  sort: 'popularity',
};

export default function App() {
  const { toast, cartStats } = useStore();
  const [activeCategory, setActiveCategory] = useState('Fruits & Vegetables');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [allKnownProducts, setAllKnownProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [subcategoryCounts, setSubcategoryCounts] = useState({});
  const [loading, setLoading] = useState(true);

  // Modals & Drawers
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [trackOpen, setTrackOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch products from Express/MongoDB API
  const fetchProducts = useCallback(
    async (pageToLoad = 1, append = false) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('category', debouncedSearch ? 'All' : activeCategory);
        params.set('subcategory', filters.subcategory);
        params.set('quickFilter', filters.quickFilter);
        params.set('sort', filters.sort);
        params.set('page', String(pageToLoad));
        params.set('limit', '12');

        if (debouncedSearch) params.set('search', debouncedSearch);
        if (filters.minPrice !== null) params.set('minPrice', String(filters.minPrice));
        if (filters.maxPrice !== null) params.set('maxPrice', String(filters.maxPrice));
        if (filters.minDiscount !== null) params.set('minDiscount', String(filters.minDiscount));
        if (filters.productTypes.length > 0) {
          params.set('productTypes', filters.productTypes.join(','));
        }
        if (filters.minRating !== null) params.set('minRating', String(filters.minRating));
        if (filters.includeOutOfStock) params.set('includeOutOfStock', 'true');

        const data = await apiRequest(`/products?${params.toString()}`);
        setProducts((prev) => (append ? [...prev, ...data.products] : data.products));
        setAllKnownProducts((prev) => {
          const map = new Map(prev.map((p) => [p._id, p]));
          for (const p of data.products) map.set(p._id, p);
          return Array.from(map.values());
        });
        setTotal(data.total);
        setHasMore(data.hasMore);
        setSubcategoryCounts(data.subcategoryCounts || {});
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [activeCategory, debouncedSearch, filters]
  );

  useEffect(() => {
    fetchProducts(1, false);
  }, [fetchProducts]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage, true);
  };

  const handleChangeFilters = (patch) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectCategory = (cat) => {
    setActiveCategory(cat);
    setSearchQuery('');
    setDebouncedSearch('');
    setPage(1);
    setFilters(INITIAL_FILTERS);
  };

  const handleClearAll = () => {
    setPage(1);
    setSearchQuery('');
    setDebouncedSearch('');
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8]">
      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={() => fetchProducts(1, false)}
        onOpenLocationModal={() => setLocationOpen(true)}
        onOpenAuthModal={() => setAuthOpen(true)}
        onOpenWishlistDrawer={() => setWishlistOpen(true)}
        onOpenCartDrawer={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <CategoryHero
          activeCategory={activeCategory}
          activeSubcategory={filters.subcategory}
          onSelectCategory={handleSelectCategory}
          onSelectSubcategory={(sub) => handleChangeFilters({ subcategory: sub })}
          onOpenLocationModal={() => setLocationOpen(true)}
        />

        {/* Two-column Storefront Layout */}
        <section className="max-w-[1400px] mx-auto px-4 lg:px-6 pt-2">
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block w-[245px] shrink-0">
              <FilterSidebar
                filters={filters}
                subcategoryCounts={subcategoryCounts}
                activeCategory={activeCategory}
                onChangeFilters={handleChangeFilters}
                onClearAll={handleClearAll}
              />
            </div>

            {/* Right Main Catalog */}
            <div className="flex-1 w-full min-w-0">
              <PromoBanner
                onShopFreshDeals={() =>
                  handleChangeFilters({ quickFilter: '20%+ OFF', sort: 'discount' })
                }
              />

              {/* Shop Faster Chips + Sort Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(true)}
                    className="lg:hidden shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#DCE5DF] bg-white text-xs font-bold text-[#13261B] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#179948]" />
                    Filters
                  </button>
                  <span className="text-xs font-bold text-[#13261B] shrink-0 mr-1">
                    Shop Faster
                  </span>
                  {QUICK_FILTERS.map((chip) => {
                    const active = filters.quickFilter === chip;
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => handleChangeFilters({ quickFilter: chip })}
                        className={`shrink-0 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#179948] border-[#179948] text-white shadow-xs'
                            : 'bg-white border-[#DCE5DF] text-[#2B3D32] hover:border-[#179948] hover:text-[#179948]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <span className="text-xs text-[#5C6B62]">Sort by:</span>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleChangeFilters({ sort: e.target.value })}
                    aria-label="Sort products"
                    className="bg-white border border-[#DCE5DF] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#13261B] focus:outline-none focus:border-[#179948] cursor-pointer"
                  >
                    <option value="popularity">Popularity</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="discount">Highest Discount</option>
                    <option value="rating">Customer Rating</option>
                  </select>
                </div>
              </div>

              {/* Active Filter Pills */}
              {(filters.subcategory !== 'All' ||
                filters.quickFilter !== 'All' ||
                filters.minPrice !== null ||
                filters.maxPrice !== null ||
                filters.minDiscount !== null ||
                filters.productTypes.length > 0 ||
                filters.minRating !== null ||
                filters.includeOutOfStock) && (
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {filters.subcategory !== 'All' && (
                    <button
                      type="button"
                      onClick={() => handleChangeFilters({ subcategory: 'All' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      {filters.subcategory} <X className="w-3 h-3" />
                    </button>
                  )}
                  {filters.quickFilter !== 'All' && (
                    <button
                      type="button"
                      onClick={() => handleChangeFilters({ quickFilter: 'All' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      {filters.quickFilter} <X className="w-3 h-3" />
                    </button>
                  )}
                  {(filters.minPrice !== null || filters.maxPrice !== null) && (
                    <button
                      type="button"
                      onClick={() => handleChangeFilters({ minPrice: null, maxPrice: null })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      ₹{filters.minPrice ?? 0} – {filters.maxPrice >= 9999 ? '₹500+' : `₹${filters.maxPrice}`}{' '}
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  {filters.minDiscount !== null && (
                    <button
                      type="button"
                      onClick={() => handleChangeFilters({ minDiscount: null })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      {filters.minDiscount}%+ OFF <X className="w-3 h-3" />
                    </button>
                  )}
                  {filters.productTypes.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() =>
                        handleChangeFilters({
                          productTypes: filters.productTypes.filter((x) => x !== t),
                        })
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      {t} <X className="w-3 h-3" />
                    </button>
                  ))}
                  {filters.minRating !== null && (
                    <button
                      type="button"
                      onClick={() => handleChangeFilters({ minRating: null })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EEF8F1] border border-[#C7E3CF] text-[11px] font-semibold text-[#136F3A] cursor-pointer"
                    >
                      {filters.minRating}★ & above <X className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-[11px] font-bold text-[#E53935] hover:underline ml-1 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Product Count Bar */}
              <div className="flex items-center justify-between text-xs text-[#5C6B62] mb-3">
                <span className="font-bold text-[#13261B]">
                  {debouncedSearch
                    ? `Search results for "${debouncedSearch}" (${total})`
                    : `${total} products`}
                </span>
                <span>
                  Showing {products.length} of {total} products
                </span>
              </div>

              {/* Product Grid */}
              {loading && products.length === 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white border border-[#E2E9E4] rounded-xl p-3 h-64 animate-pulse"
                    >
                      <div className="h-4 w-16 bg-[#EBF0EC] rounded mb-3" />
                      <div className="h-24 bg-[#F4F7F5] rounded-lg mb-3" />
                      <div className="h-4 w-3/4 bg-[#EBF0EC] rounded mb-2" />
                      <div className="h-8 bg-[#EBF0EC] rounded-lg mt-6" />
                    </div>
                  ))}
                </div>
              ) : products.length === 0 ? (
                <div className="bg-white border border-[#E2E9E4] rounded-2xl p-10 text-center">
                  <p className="font-display text-base font-bold text-[#13261B]">
                    No matching products found
                  </p>
                  <p className="text-xs text-[#5C6B62] mt-1">
                    Try clearing some filters or searching for another grocery item.
                  </p>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="mt-4 px-5 py-2 rounded-lg bg-[#179948] text-white text-xs font-bold cursor-pointer"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      onOpenDetail={setSelectedProduct}
                    />
                  ))}
                </div>
              )}

              {/* Load More Button */}
              {hasMore && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="bg-white hover:bg-[#EEF8F1] border border-[#C7DBD0] hover:border-[#179948] text-[#13261B] hover:text-[#136F3A] text-xs font-bold px-6 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <span>{loading ? 'Loading...' : 'Load More Products'}</span>
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <ExploreAndFooter
          onSelectCategory={handleSelectCategory}
          onOpenTrackOrder={() => setTrackOpen(true)}
        />
      </main>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/45">
          <div className="w-80 max-w-full bg-[#F7F9F8] h-full overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display font-bold text-[#13261B]">Filter Groceries</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              subcategoryCounts={subcategoryCounts}
              activeCategory={activeCategory}
              onChangeFilters={handleChangeFilters}
              onClearAll={handleClearAll}
            />
          </div>
        </div>
      )}

      {/* Drawers & Modals */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        allProducts={allKnownProducts}
      />

      {/* Sticky Floating Cart Summary Bar */}
      {cartStats.count > 0 && !cartOpen && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-md">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full bg-[#0D3B26] hover:bg-[#114A30] text-white rounded-2xl px-4 py-3 shadow-[0_10px_28px_rgba(13,59,38,0.35)] border border-[#179948] flex items-center justify-between gap-3 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#179948] flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div className="text-left">
                <div className="text-xs font-extrabold">
                  {cartStats.count} {cartStats.count === 1 ? 'Item' : 'Items'} • ₹{cartStats.total}
                </div>
                <div className="text-[10.5px] text-[#A8DFBE]">
                  {cartStats.savings > 0
                    ? `You're saving ₹${cartStats.savings} on this order`
                    : 'Delivery in 30–45 mins'}
                </div>
              </div>
            </div>
            <span className="bg-[#179948] text-white text-xs font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 shrink-0">
              View Cart <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        allProducts={allKnownProducts}
      />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
      <TrackOrderModal open={trackOpen} onClose={() => setTrackOpen(false)} />
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      {/* Live Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-bold flex items-center gap-2 transition-all ${
            toast.type === 'error'
              ? 'bg-[#E53935] text-white'
              : 'bg-[#0D3B26] text-white border border-[#179948]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-[#7EE895] shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
