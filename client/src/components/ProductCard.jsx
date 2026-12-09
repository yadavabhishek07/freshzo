import React, { useState } from 'react';
import { ChevronDown, Heart, Minus, Plus } from 'lucide-react';
import { useStore } from '../context/StoreContext';

function getBadgeStyle(type) {
  switch (type) {
    case 'discount':
      return 'bg-[#E53935] text-white';
    case 'bestseller':
      return 'bg-[#127A52] text-white';
    case 'fresh':
    case 'new':
      return 'bg-[#199B48] text-white';
    default:
      return 'bg-[#179948] text-white';
  }
}

export default function ProductCard({ product, onOpenDetail }) {
  const { cart, updateCartItem, wishlistIds, toggleWishlist } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const variant = product.variants[selectedVariantIdx] || product.variants[0];
  const isWishlisted = wishlistIds.includes(product._id);

  const cartItem = cart.find(
    (item) => item.productId === product._id && item.variantLabel === variant.label
  );
  const qty = cartItem?.quantity || 0;

  return (
    <article className="bg-white border border-[#E2E9E4] rounded-2xl p-3 flex flex-col justify-between hover:border-[#9FD3B1] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(13,59,38,0.09)] transition-all duration-200 group">
      {/* Top Badge + Wishlist */}
      <div>
        <div className="flex items-center justify-between gap-2 min-h-[22px]">
          {product.badge?.text ? (
            <span
              className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md shadow-2xs ${getBadgeStyle(
                product.badge.type
              )}`}
            >
              {product.badge.text}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={() => toggleWishlist(product._id, product.name)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="p-1.5 rounded-full hover:bg-[#F2F7F4] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-all ${
                isWishlisted
                  ? 'fill-[#E53935] text-[#E53935] scale-110'
                  : 'text-[#8C9B92] hover:text-[#E53935]'
              }`}
            />
          </button>
        </div>

        {/* Product Image Stage */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="w-full h-28 my-2 rounded-xl bg-gradient-to-b from-[#FAFDFB] to-[#F3F8F5] flex items-center justify-center overflow-hidden cursor-pointer p-2"
        >
          <img
            src={product.image}
            alt={product.name}
            className="max-h-24 w-auto object-contain drop-shadow-[0_4px_8px_rgba(13,59,38,0.12)] group-hover:scale-108 transition-transform duration-200"
          />
        </button>

        {/* Product Title */}
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="text-left w-full cursor-pointer"
        >
          <h3 className="text-[13.5px] font-bold text-[#13261B] leading-snug line-clamp-1 group-hover:text-[#179948] transition-colors">
            {product.name}
          </h3>
        </button>

        {/* Variant Selector */}
        <div className="mt-1.5 relative">
          {product.variants.length > 1 ? (
            <div className="relative inline-block w-full">
              <select
                value={selectedVariantIdx}
                onChange={(e) => setSelectedVariantIdx(Number(e.target.value))}
                aria-label={`Select pack size for ${product.name}`}
                className="w-full appearance-none bg-[#F8FAF9] border border-[#E2E9E4] rounded-md px-2 py-1 pr-6 text-[11.5px] font-medium text-[#45574C] focus:outline-none focus:border-[#179948] cursor-pointer"
              >
                {product.variants.map((v, idx) => (
                  <option key={v.label} value={idx}>
                    {v.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#5C6B62] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          ) : (
            <div className="text-[11.5px] font-medium text-[#5C6B62] py-1">
              {variant.label}
            </div>
          )}
        </div>
      </div>

      {/* Price + ADD Button */}
      <div className="mt-2.5">
        <div className="flex items-baseline justify-between gap-1 mb-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-extrabold text-[#13261B]">
              ₹{variant.price}
            </span>
            {variant.mrp > variant.price && (
              <span className="text-[11.5px] text-[#8B9A91] line-through">
                ₹{variant.mrp}
              </span>
            )}
          </div>
          <span className="text-[10.5px] font-medium text-[#6B7A71]">
            {variant.unitPriceText}
          </span>
        </div>

        {!product.inStock ? (
          <button
            type="button"
            disabled
            className="w-full py-1.5 rounded-lg bg-[#EEF2EF] text-[#7D8C83] text-xs font-bold cursor-not-allowed"
          >
            OUT OF STOCK
          </button>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={() => updateCartItem(product, variant, 1)}
            className="w-full py-2 rounded-xl bg-gradient-to-r from-[#179948] to-[#13853E] hover:from-[#13803C] hover:to-[#0F6E32] text-white text-xs font-extrabold tracking-wide transition-all shadow-xs hover:shadow-sm active:scale-[0.98] cursor-pointer"
          >
            ADD
          </button>
        ) : (
          <div className="w-full py-1 px-2 rounded-lg bg-[#179948] text-white flex items-center justify-between shadow-xs">
            <button
              type="button"
              onClick={() => updateCartItem(product, variant, qty - 1)}
              aria-label="Decrease quantity"
              className="p-0.5 hover:bg-white/15 rounded cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-bold">{qty}</span>
            <button
              type="button"
              onClick={() => updateCartItem(product, variant, qty + 1)}
              aria-label="Increase quantity"
              className="p-0.5 hover:bg-white/15 rounded cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
