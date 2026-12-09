import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const StoreContext = createContext(null);

const GUEST_CART_KEY = 'freshzo_guest_cart';
const GUEST_WISHLIST_KEY = 'freshzo_guest_wishlist';
const LOCATION_KEY = 'freshzo_location';

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [location, setLocationState] = useState(
    () => localStorage.getItem(LOCATION_KEY) || 'Gomti Nagar, Lucknow'
  );
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2800 ? null : prev));
    }, 3000);
  }, []);

  // Load user session on boot
  useEffect(() => {
    const token = localStorage.getItem('freshzo_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then(async (data) => {
        setUser(data.user);
        if (data.user.location) setLocationState(data.user.location);
        if (data.user.wishlist) {
          setWishlistIds(data.user.wishlist.map((id) => String(id)));
        }
        const cartRes = await apiRequest('/cart');
        setCart(cartRes.items || []);
      })
      .catch(() => {
        localStorage.removeItem('freshzo_token');
      })
      .finally(() => setAuthLoading(false));
  }, []);

  // Persist guest cart/wishlist locally
  useEffect(() => {
    if (!user) {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlistIds));
    }
  }, [wishlistIds, user]);

  const setLocation = useCallback(
    async (newLoc) => {
      setLocationState(newLoc);
      localStorage.setItem(LOCATION_KEY, newLoc);
      if (user) {
        try {
          await apiRequest('/auth/location', {
            method: 'PATCH',
            body: JSON.stringify({ location: newLoc }),
          });
        } catch {
          // ignore
        }
      }
      showToast(`Delivery location set to ${newLoc}`);
    },
    [user, showToast]
  );

  const loginSuccess = useCallback(
    async (token, userData) => {
      localStorage.setItem('freshzo_token', token);
      setUser(userData);
      if (userData.location) setLocationState(userData.location);
      if (userData.wishlist) setWishlistIds(userData.wishlist.map(String));

      // Sync any guest cart items to MongoDB
      if (cart.length > 0) {
        try {
          const synced = await apiRequest('/cart/sync', {
            method: 'POST',
            body: JSON.stringify({
              items: cart.map((c) => ({
                productId: c.productId,
                variantLabel: c.variantLabel,
                quantity: c.quantity,
              })),
            }),
          });
          setCart(synced.items || []);
        } catch {
          // ignore
        }
      } else {
        const cartRes = await apiRequest('/cart');
        setCart(cartRes.items || []);
      }
      showToast(`Welcome back, ${userData.name}!`);
    },
    [cart, showToast]
  );

  const updateProfile = useCallback(async (profile) => {
    const data = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(profile),
    });
    setUser(data.user);
    if (data.user.location) {
      setLocationState(data.user.location);
      localStorage.setItem(LOCATION_KEY, data.user.location);
    }
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('freshzo_token');
    setUser(null);
    setCart([]);
    localStorage.removeItem(GUEST_CART_KEY);
    showToast('Signed out successfully');
  }, [showToast]);

  const updateCartItem = useCallback(
    async (product, variant, quantity) => {
      const productId = product._id || product.productId;
      const variantLabel = variant.label || variant.variantLabel;

      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === productId && item.variantLabel === variantLabel
        );
        if (quantity <= 0) {
          return prev.filter(
            (item) => !(item.productId === productId && item.variantLabel === variantLabel)
          );
        }
        if (idx > -1) {
          const next = [...prev];
          next[idx] = { ...next[idx], quantity };
          return next;
        }
        return [
          ...prev,
          {
            productId,
            name: product.name,
            image: product.image,
            category: product.category,
            subcategory: product.subcategory,
            variantLabel,
            price: variant.price,
            mrp: variant.mrp,
            unitPriceText: variant.unitPriceText,
            quantity,
          },
        ];
      });

      if (user) {
        try {
          await apiRequest('/cart', {
            method: 'PUT',
            body: JSON.stringify({ productId, variantLabel, quantity }),
          });
        } catch {
          // optimistic update stays
        }
      }
    },
    [user]
  );

  const clearCart = useCallback(async () => {
    setCart([]);
    localStorage.removeItem(GUEST_CART_KEY);
    if (user) {
      try {
        await apiRequest('/cart', { method: 'DELETE' });
      } catch {
        // ignore
      }
    }
  }, [user]);

  const toggleWishlist = useCallback(
    async (productId, productName) => {
      const isAlready = wishlistIds.includes(productId);
      setWishlistIds((prev) =>
        isAlready ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
      showToast(
        isAlready
          ? `Removed ${productName || 'item'} from Wishlist`
          : `Saved ${productName || 'item'} to Wishlist`
      );
      if (user) {
        try {
          await apiRequest('/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ productId }),
          });
        } catch {
          // ignore
        }
      }
    },
    [wishlistIds, user, showToast]
  );

  const cartStats = useMemo(() => {
    let count = 0;
    let total = 0;
    let totalMrp = 0;
    for (const item of cart) {
      count += item.quantity;
      total += item.price * item.quantity;
      totalMrp += item.mrp * item.quantity;
    }
    return { count, total, totalMrp, savings: Math.max(0, totalMrp - total) };
  }, [cart]);

  const value = {
    user,
    authLoading,
    location,
    setLocation,
    cart,
    cartStats,
    updateCartItem,
    clearCart,
    wishlistIds,
    toggleWishlist,
    loginSuccess,
    updateProfile,
    logout,
    toast,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
