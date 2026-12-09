import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useStore } from '../context/StoreContext';

export default function CartDrawer({ open, onClose, allProducts = [] }) {
  const { user, location, cart, cartStats, updateCartItem, clearCart, showToast } = useStore();
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    setPhone(user?.phone || '');
  }, [user?.phone]);

  if (!open) return null;

  const promoCode = appliedPromo.toUpperCase();
  let promoDiscount = 0;
  if (promoCode === 'FRESH20') {
    promoDiscount = Math.round(cartStats.total * 0.2);
  } else if (promoCode === 'SAVE50' && cartStats.total >= 250) {
    promoDiscount = 50;
  }

  const afterPromo = Math.max(0, cartStats.total - promoDiscount);
  const deliveryFee = afterPromo >= 499 || afterPromo === 0 ? 0 : 29;
  const grandTotal = afterPromo + deliveryFee;
  const freeDeliveryRemaining = Math.max(0, 499 - afterPromo);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'FRESH20' || (code === 'SAVE50' && cartStats.total >= 250)) {
      setAppliedPromo(code);
      showToast(`Promo code ${code} applied!`);
    } else if (code === 'SAVE50') {
      showToast('SAVE50 requires minimum order of ₹250', 'error');
    } else {
      showToast('Invalid promo code. Try FRESH20!', 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacingOrder(true);
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((c) => ({
            productId: c.productId,
            variantLabel: c.variantLabel,
            quantity: c.quantity,
          })),
          customerName: customerName || user?.name || 'Guest Shopper',
          phone,
          deliveryAddress: address,
          cityArea: location,
          paymentMethod,
          promoCode: appliedPromo,
        }),
      });
      setPlacedOrder(res.order);
      await clearCart();
      setAppliedPromo('');
      setStep('success');
      showToast(`Order ${res.order.orderNumber} confirmed!`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleClose = () => {
    if (step === 'success') setStep('cart');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#10251A]/45 backdrop-blur-sm">
      <div className="w-full max-w-[480px] bg-[#F7F9F8] h-full flex flex-col shadow-2xl animate-slide-in-right">
        {/* Header */}
        <div className="relative px-5 py-4 border-b border-[#E7EEE9] flex items-center justify-between bg-white text-[#13261B]">
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#B8EDC6] via-[#179948] to-[#0D3B26]" />
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EAF6ED] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5 text-[#179948]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold leading-tight">
                {step === 'checkout'
                  ? 'Checkout'
                  : step === 'success'
                  ? 'Order placed'
                  : `Your basket (${cartStats.count})`}
              </h2>
              <p className="text-xs text-[#68776E] mt-0.5">
                {step === 'checkout'
                  ? 'Almost there — confirm your delivery details'
                  : step === 'success'
                  ? 'Your fresh groceries are on their way'
                  : `30–45 min delivery · ${location}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-full bg-[#F4F7F5] hover:bg-[#EAF6ED] text-[#45574C] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {step === 'success' && placedOrder ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 rounded-[28px] bg-[#EAF6ED] text-[#179948] flex items-center justify-center mb-5 shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#13261B]">
              Order confirmed!
            </h3>
            <p className="text-sm text-[#68776E] mt-1 max-w-xs">
              Your fresh groceries are being handpicked right now.
            </p>
            <div className="mt-6 w-full bg-white border border-[#E4EBE6] rounded-2xl p-4 text-left text-xs space-y-3 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[#5C6B62]">Order ID</span>
                <span className="font-bold text-[#13261B]">{placedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B62]">Estimated Arrival</span>
                <span className="font-bold text-[#179948]">{placedOrder.etaText}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B62]">Payment</span>
                <span className="font-bold text-[#13261B]">{placedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between border-t border-[#E4EBE6] pt-2 text-sm">
                <span className="font-bold text-[#13261B]">Total Paid</span>
                <span className="font-extrabold text-[#179948]">₹{placedOrder.total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full py-3 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white font-bold text-sm shadow-sm transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 p-6 flex flex-col items-center justify-center text-center">
            <div className="w-24 h-24 rounded-[30px] bg-white border border-[#E4EBE6] text-[#179948] flex items-center justify-center mb-5 shadow-sm">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#13261B]">
              Your basket is empty
            </h3>
            <p className="text-sm text-[#68776E] mt-2 max-w-xs leading-relaxed">
              Fill it with fresh picks, everyday essentials and little treats.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 px-6 py-3 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
            >
              Start shopping
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form onSubmit={handlePlaceOrder} className="flex-1 overflow-y-auto p-5 space-y-4">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className="text-sm font-bold text-[#16803D] hover:underline cursor-pointer"
            >
              ← Back to basket
            </button>

            <div className="rounded-2xl border border-[#E5ECE7] bg-white p-4 shadow-sm">
              <h3 className="text-sm font-extrabold text-[#13261B] mb-3">Delivery details</h3>
              <label className="block text-xs font-bold text-[#45574C] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full border border-[#DCE5DF] rounded-xl bg-[#FBFCFB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#179948]/15 focus:border-[#179948]"
              />

              <label className="block text-xs font-bold text-[#45574C] mt-3 mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full border border-[#DCE5DF] rounded-xl bg-[#FBFCFB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#179948]/15 focus:border-[#179948]"
              />

              <label className="block text-xs font-bold text-[#45574C] mt-3 mb-1">
                Delivery Address ({location})
              </label>
              <textarea
                required
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat No., Street, Landmark"
                className="w-full border border-[#DCE5DF] rounded-xl bg-[#FBFCFB] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#179948]/15 focus:border-[#179948]"
              />
            </div>

            <div className="rounded-2xl border border-[#E5ECE7] bg-white p-4 shadow-sm">
              <label className="block text-sm font-extrabold text-[#13261B] mb-3">Payment method</label>
              <div className="grid grid-cols-2 gap-2">
                {['Razorpay', 'COD'].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    aria-pressed={paymentMethod === m}
                    className={`py-3 px-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                      paymentMethod === m
                        ? 'bg-[#EAF6ED] border-[#179948] text-[#136F3A] ring-2 ring-[#179948]/10'
                        : 'bg-white border-[#E2E9E4] text-[#45574C] hover:border-[#9BCFA9]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-[#E2E9E4] text-xs space-y-2 shadow-sm">
              <div className="flex justify-between">
                <span className="text-[#5C6B62]">Items Subtotal</span>
                <span className="font-semibold">₹{cartStats.total}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#179948]">
                  <span>Promo ({appliedPromo})</span>
                  <span>-₹{promoDiscount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#5C6B62]">Delivery Fee</span>
                <span className="font-semibold text-[#179948]">
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2E9E4] text-sm font-extrabold text-[#13261B]">
                <span>To Pay</span>
                <span>₹{grandTotal}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placingOrder}
              className="w-full py-3.5 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {placingOrder ? 'Placing Order...' : `Confirm & Pay ₹${grandTotal}`}
            </button>
          </form>
        ) : (
          <>
            {/* Free Delivery Progress */}
            <div className="mx-5 mt-4 px-4 py-3.5 rounded-2xl bg-[#EAF6ED] border border-[#D2EAD9] text-xs text-[#136F3A] font-medium">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 shrink-0" />
                {freeDeliveryRemaining > 0 ? (
                  <span>
                    Add <strong>₹{freeDeliveryRemaining}</strong> more for{' '}
                    <strong>FREE Delivery</strong>!
                  </span>
                ) : (
                  <span>🎉 You unlocked <strong>FREE Delivery</strong> on this order!</span>
                )}
              </div>
              <div className="w-full h-2 bg-white rounded-full overflow-hidden mt-2.5">
                <div
                  className="h-full bg-[#179948] rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.round((afterPromo / 499) * 100))}%` }}
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="text-sm font-extrabold text-[#13261B]">Your items</h3>
                <span className="text-xs text-[#68776E]">{cartStats.count} item(s)</span>
              </div>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantLabel}`}
                  className="flex items-center gap-3 p-3 rounded-2xl border border-[#E7EEE9] bg-white shadow-[0_2px_8px_rgba(13,59,38,0.035)]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-contain rounded-xl bg-[#F7F9F8] p-1.5"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-[#13261B] truncate">{item.name}</h4>
                    <div className="text-xs text-[#68776E] mt-0.5">{item.variantLabel}</div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-sm font-extrabold text-[#13261B]">
                        ₹{item.price * item.quantity}
                      </span>
                      {item.mrp > item.price && (
                        <span className="text-[11px] text-[#8B9A91] line-through">
                          ₹{item.mrp * item.quantity}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-[#EAF6ED] text-[#136F3A] border border-[#CBE7D4] rounded-xl px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartItem(item, item, item.quantity - 1)}
                      aria-label={item.quantity === 1 ? `Remove ${item.name}` : `Decrease ${item.name} quantity`}
                      className="p-0.5 hover:bg-white rounded-md cursor-pointer"
                    >
                      {item.quantity === 1 ? (
                        <Trash2 className="w-3.5 h-3.5" />
                      ) : (
                        <Minus className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <span className="text-xs font-bold min-w-[16px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartItem(item, item, item.quantity + 1)}
                      aria-label={`Increase ${item.name} quantity`}
                      className="p-0.5 hover:bg-white rounded-md cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Promo Code Box + Quick Apply Pills */}
              <form onSubmit={handleApplyPromo} className="mt-1 p-4 rounded-2xl bg-white border border-[#E7EEE9]">
                <label className="text-sm font-extrabold text-[#13261B] flex items-center gap-2 mb-2.5">
                  <Tag className="w-3.5 h-3.5 text-[#179948]" /> Apply Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter FRESH20"
                    className="flex-1 border border-[#DCE5DF] bg-[#FBFCFB] rounded-xl px-3 py-2.5 text-xs uppercase focus:outline-none focus:border-[#179948]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#0D3B26] text-white text-xs font-bold cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    { code: 'FRESH20', label: 'FRESH20 • 20% OFF' },
                    { code: 'SAVE50', label: 'SAVE50 • ₹50 OFF (₹250+)' },
                  ].map((offer) => (
                    <button
                      key={offer.code}
                      type="button"
                      onClick={() => {
                        if (offer.code === 'SAVE50' && cartStats.total < 250) {
                          showToast('SAVE50 requires minimum order of ₹250', 'error');
                          return;
                        }
                        setPromoInput(offer.code);
                        setAppliedPromo(offer.code);
                        showToast(`Promo code ${offer.code} applied!`);
                      }}
                      className={`text-[10.5px] font-bold px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                        appliedPromo === offer.code
                          ? 'bg-[#EEF8F1] border-[#179948] text-[#136F3A]'
                          : 'bg-[#F8FAF9] border-[#DCE5DF] text-[#45574C] hover:border-[#179948]'
                      }`}
                    >
                      {offer.label}
                    </button>
                  ))}
                </div>
              </form>

              {/* Last-Minute Impulse Add-ons */}
              {allProducts.length > 0 && (
                <div className="pt-2">
                  <div className="text-sm font-extrabold text-[#13261B] mb-2.5">
                    Add something extra
                  </div>
                  <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                    {allProducts
                      .filter(
                        (p) =>
                          p.inStock &&
                          !cart.some((c) => c.productId === p._id)
                      )
                      .slice(0, 3)
                      .map((p) => {
                        const v = p.variants[0];
                        return (
                          <div
                            key={p._id}
                            className="min-w-[128px] border border-[#E7EEE9] rounded-2xl p-2.5 flex flex-col justify-between bg-white shadow-[0_2px_8px_rgba(13,59,38,0.035)]"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-full h-16 object-contain mb-1"
                            />
                            <div className="text-xs font-bold text-[#13261B] line-clamp-1">
                              {p.name}
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-[11px] font-extrabold text-[#13261B]">
                                ₹{v.price}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartItem(p, v, 1)}
                                className="px-2.5 py-1 rounded-lg bg-[#EAF6ED] border border-[#CBE7D4] text-[#136F3A] text-[10px] font-bold cursor-pointer"
                              >
                                + ADD
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            <div className="p-5 border-t border-[#E7EEE9] bg-white space-y-2 shadow-[0_-8px_24px_rgba(13,59,38,0.04)]">
              <div className="flex justify-between text-xs text-[#5C6B62]">
                <span>Subtotal (Saved ₹{cartStats.savings})</span>
                <span className="font-bold text-[#13261B]">₹{cartStats.total}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-xs text-[#179948] font-semibold">
                  <span>Promo Discount ({appliedPromo})</span>
                  <span>-₹{promoDiscount}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[#5C6B62]">
                <span>Delivery Fee</span>
                <span className="font-bold text-[#179948]">
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#13261B] pt-1 border-t border-[#E2E9E4]">
                <span>Total</span>
                <span>₹{grandTotal}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCustomerName(user?.name || '');
                  setStep('checkout');
                }}
                className="mt-2 w-full py-3.5 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white font-extrabold text-sm shadow-sm transition-colors cursor-pointer"
              >
                Proceed to Checkout • ₹{grandTotal}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
