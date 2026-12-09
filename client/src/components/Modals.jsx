import React, { useEffect, useState } from 'react';
import {
  ChevronRight,
  Check,
  Gift,
  Heart,
  Home,
  LockKeyhole,
  LogIn,
  Mail,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  Star,
  Trash2,
  Truck,
  UserRound,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useStore } from '../context/StoreContext';

const PRESET_LOCATIONS = [
  'Gomti Nagar, Lucknow',
  'Hazratganj, Lucknow',
  'Indira Nagar, Lucknow',
  'Aliganj, Lucknow',
  'Indiranagar, Bengaluru',
  'Bandra West, Mumbai',
];

const ACCOUNT_BENEFITS = [
  { icon: Gift, label: 'Fresh deals and member-only offers' },
  { icon: Truck, label: 'Track your delivery in real time' },
  { icon: RefreshCw, label: 'Easy order management' },
  { icon: Heart, label: 'Save favourites to your wishlist' },
  { icon: Zap, label: 'A faster, smoother checkout' },
];

export function LocationModal({ open, onClose }) {
  const { location, setLocation } = useStore();
  const [custom, setCustom] = useState('');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-[#E2E9E4]">
        <div className="flex items-center justify-between pb-3 border-b border-[#EBF0EC]">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#179948]" />
            <h3 className="font-display text-base font-bold text-[#13261B]">
              Choose Delivery Location
            </h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-5 h-5 text-[#5C6B62]" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {PRESET_LOCATIONS.map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => {
                setLocation(loc);
                onClose();
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium flex items-center justify-between cursor-pointer ${
                location === loc
                  ? 'bg-[#EEF8F1] border-[#179948] text-[#136F3A] font-bold'
                  : 'border-[#E2E9E4] hover:border-[#B6D7C1] text-[#13261B]'
              }`}
            >
              <span>{loc}</span>
              {location === loc && <Check className="w-4 h-4 text-[#179948]" />}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (custom.trim()) {
              setLocation(custom.trim());
              setCustom('');
              onClose();
            }
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Or enter your area / pincode..."
            className="flex-1 border border-[#DCE5DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#179948]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#179948] text-white text-xs font-bold cursor-pointer"
          >
            Save
          </button>
        </form>
      </div>
    </div>
  );
}

export function AuthModal({ open, onClose }) {
  const { user, loginSuccess, logout, updateProfile, showToast } = useStore();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
  });
  const [editingProfile, setEditingProfile] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (open && user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
      });
      setEditingProfile(false);
      apiRequest('/orders')
        .then((res) => setOrders(res.orders || []))
        .catch(() => {});
    }
  }, [open, user]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login' ? { email, password } : { name, email, password, phone };
      const res = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await loginSuccess(res.token, res.user);
      onClose();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      setEditingProfile(false);
      showToast('Profile updated successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#F3F6F8]">
      <div className="mx-auto min-h-screen max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-8">
        <header className="flex h-[76px] items-center justify-between border-b border-[#E4EAF0]">
          <div className="flex items-center gap-3">
            <img
              src="/images/freshzo-logo.jpg"
              alt=""
              className="h-10 w-10 rounded-xl object-cover"
            />
            <div>
              <div className="font-display text-xl font-extrabold leading-none text-[#0D3B26]">
                Fresh<span className="text-[#179948]">zo</span>
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#74837A]">
                Fresh groceries. Happier you.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-2 rounded-xl border border-[#DCE5DF] bg-white px-3 py-2 text-xs font-bold text-[#45574C] transition-colors hover:border-[#179948] hover:text-[#136F3A] cursor-pointer"
          >
            <span className="hidden sm:inline">Continue shopping</span>
            <X className="h-4 w-4" />
          </button>
        </header>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 py-4 text-xs text-[#78868E]">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 transition-colors hover:text-[#136F3A] cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            Home
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#A7B1B8]" />
          <span className="font-bold text-[#24382C]">
            {user ? 'My Profile' : 'Login / Register'}
          </span>
        </nav>

        <main className="grid items-stretch gap-5 min-[900px]:grid-cols-[minmax(0,1.45fr)_minmax(360px,0.78fr)]">
          <section className="order-2 relative min-h-[420px] overflow-hidden rounded-3xl border border-[#DDEBE1] bg-gradient-to-br from-[#EDF8F0] via-[#F3F8F7] to-[#FFF8EF] p-6 shadow-sm sm:p-9 min-[900px]:order-1 lg:min-h-[520px]">
            <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border-[34px] border-white/40" />
            <div className="absolute bottom-0 right-0 hidden h-[88%] w-[43%] overflow-hidden rounded-tl-[150px] lg:block">
              <img
                src="/images/hero-crate.jpg"
                alt="Fresh produce at the market"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#EFF8F1] via-[#EFF8F1]/25 to-transparent" />
            </div>
            <div className="relative z-10 max-w-2xl lg:max-w-[58%]">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D7EBDD] bg-white/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#136F3A]">
                <span className="h-2 w-2 rounded-full bg-[#179948]" />
                Your neighbourhood grocery store
              </div>
              <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#13261B] sm:text-5xl">
                {user ? (
                  <>
                    Welcome back,
                    <span className="block text-[#179948]">{user.name.split(' ')[0]}.</span>
                  </>
                ) : (
                  <>
                    Welcome to
                    <span className="block text-[#179948]">Freshzo</span>
                  </>
                )}
              </h1>
              <p className="mt-3 text-base font-bold italic text-[#274333] sm:text-lg">
                Fresh groceries. Happier you.
              </p>
              <p className="mt-3 max-w-lg text-sm leading-6 text-[#5C6B62]">
                {user
                  ? 'Your fresh picks, delivery details and order updates — all in one place.'
                  : 'Sign in or create your account to shop fresh, track deliveries and keep your favourites close.'}
              </p>

              <ul className="mt-7 space-y-3.5">
                {ACCOUNT_BENEFITS.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-3 text-sm font-semibold text-[#24382C]">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#179948] shadow-sm">
                      <Icon className="h-4 w-4" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative z-10 mt-7 inline-flex items-center gap-2 rounded-xl bg-white/85 px-3.5 py-2.5 text-xs font-bold text-[#136F3A] shadow-sm lg:absolute lg:bottom-7 lg:left-9">
              <MapPin className="h-4 w-4" />
              Delivering fresh to {user?.location || 'your neighbourhood'}
            </div>
          </section>

          <section className="order-1 self-start rounded-3xl border border-[#E2E8ED] bg-white p-5 shadow-[0_8px_28px_rgba(19,38,27,0.07)] sm:p-7 min-[900px]:order-2">
            {user ? (
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#179948]">
                      Freshzo member
                    </p>
                    <h2 className="mt-1 text-xl font-extrabold text-[#13261B]">Your account</h2>
                    <p className="mt-1 text-xs text-[#74837A]">
                      Manage your profile and recent orders.
                    </p>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF6ED] text-[#179948]">
                    <UserRound className="h-5 w-5" />
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5ECE7] bg-[#FBFCFB] p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#13261B]">Personal details</h3>
                      <p className="mt-0.5 text-[11px] text-[#7A8980]">Your account information</p>
                    </div>
                    {!editingProfile && (
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="rounded-full bg-[#EAF6ED] px-3 py-1.5 text-xs font-bold text-[#136F3A] transition-colors hover:bg-[#DFF2E5] cursor-pointer"
                      >
                        Edit profile
                      </button>
                    )}
                  </div>
                  {editingProfile ? (
                    <form onSubmit={handleProfileSubmit} className="space-y-3">
                      <div className="grid gap-3 xl:grid-cols-2">
                        {[
                          ['name', 'Full Name', 'text'],
                          ['email', 'Email Address', 'email'],
                          ['phone', 'Phone Number', 'tel'],
                          ['location', 'Delivery Location', 'text'],
                        ].map(([field, label, type]) => (
                          <label key={field} className="block text-xs font-bold text-[#45574C]">
                            {label}
                            <input
                              type={type}
                              required={field !== 'phone'}
                              value={profileForm[field]}
                              onChange={(e) =>
                                setProfileForm((prev) => ({ ...prev, [field]: e.target.value }))
                              }
                              className="mt-1.5 w-full rounded-xl border border-[#E2E9E4] bg-white px-3 py-2.5 text-sm text-[#13261B] focus:border-[#179948] focus:outline-none focus:ring-2 focus:ring-[#179948]/15"
                            />
                          </label>
                        ))}
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setProfileForm({
                              name: user.name || '',
                              email: user.email || '',
                              phone: user.phone || '',
                              location: user.location || '',
                            });
                            setEditingProfile(false);
                          }}
                          className="flex-1 rounded-xl border border-[#DCE5DF] py-2.5 text-xs font-bold text-[#45574C] hover:bg-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={savingProfile}
                          className="flex-1 rounded-xl bg-[#179948] py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#13803C] disabled:opacity-60 cursor-pointer"
                        >
                          {savingProfile ? 'Saving...' : 'Save changes'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-2">
                      {[
                        ['Full name', user.name],
                        ['Email address', user.email],
                        ['Phone number', user.phone || 'Add a phone number'],
                        ['Delivery location', user.location],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-start justify-between gap-3 border-b border-[#EDF1EE] py-2 last:border-0 last:pb-0"
                        >
                          <span className="text-xs text-[#7A8980]">{label}</span>
                          <span className="max-w-[65%] break-words text-right text-xs font-bold text-[#24382C]">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-[#E5ECE7] p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#13261B]">Recent orders</h3>
                      <p className="mt-0.5 text-[11px] text-[#7A8980]">
                        {orders.length} order{orders.length === 1 ? '' : 's'} on your account
                      </p>
                    </div>
                    <Package className="h-5 w-5 text-[#179948]" />
                  </div>
                  {orders.length === 0 ? (
                    <div className="rounded-xl bg-[#F7F9F8] px-3 py-4 text-center">
                      <p className="text-xs font-bold text-[#45574C]">No orders yet</p>
                      <p className="mt-1 text-[11px] text-[#87948C]">
                        Your next fresh delivery will show up here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {orders.map((ord) => (
                        <div
                          key={ord._id}
                          className="flex items-center gap-2.5 rounded-xl bg-[#F7F9F8] p-3"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#179948]">
                            <Package className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-extrabold text-[#24382C]">
                              {ord.orderNumber}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#7A8980]">
                              {ord.items.length} item(s) · ₹{ord.total}
                            </div>
                          </div>
                          <span className="rounded-full bg-[#EAF6ED] px-2 py-1 text-[10px] font-bold text-[#136F3A]">
                            {ord.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  className="w-full rounded-xl border border-[#F2D1CF] bg-white py-3 text-sm font-bold text-[#C8453D] transition-colors hover:bg-[#FFF7F6] cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <div className="mb-5">
                  <h2 className="text-xl font-extrabold text-[#13261B]">
                    {mode === 'login' ? 'Login to your account' : 'Create your account'}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-[#74837A]">
                    Access your orders, wishlist, delivery details and more.
                  </p>
                </div>

                <div className="mb-5 flex rounded-xl border border-[#E5ECE7] bg-[#F7F9F8] p-1">
                  {['login', 'register'].map((tab) => {
                    const TabIcon = tab === 'login' ? LogIn : UserPlus;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setMode(tab)}
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-extrabold capitalize transition-all cursor-pointer ${
                          mode === tab
                            ? 'bg-[#0D3B26] text-white shadow-sm'
                            : 'text-[#68776E] hover:text-[#136F3A]'
                        }`}
                      >
                        <TabIcon className="h-3.5 w-3.5" />
                        {tab === 'login' ? 'Login' : 'Register'}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} className="space-y-3">
                  {mode === 'register' && (
                    <>
                      <label className="block text-xs font-bold text-[#45574C]">
                        Full name
                        <div className="mt-1.5 flex items-center gap-2.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 focus-within:border-[#179948] focus-within:ring-2 focus-within:ring-[#179948]/10">
                          <UserRound className="h-4 w-4 shrink-0 text-[#849188]" />
                          <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            className="w-full bg-transparent py-3 text-sm text-[#13261B] outline-none placeholder:text-[#9AA69F]"
                          />
                        </div>
                      </label>
                      <label className="block text-xs font-bold text-[#45574C]">
                        Phone number <span className="font-medium text-[#9AA69F]">(optional)</span>
                        <div className="mt-1.5 flex items-center gap-2.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 focus-within:border-[#179948] focus-within:ring-2 focus-within:ring-[#179948]/10">
                          <Phone className="h-4 w-4 shrink-0 text-[#849188]" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="Add a contact number"
                            className="w-full bg-transparent py-3 text-sm text-[#13261B] outline-none placeholder:text-[#9AA69F]"
                          />
                        </div>
                      </label>
                    </>
                  )}
                  <label className="block text-xs font-bold text-[#45574C]">
                    Email address
                    <div className="mt-1.5 flex items-center gap-2.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 focus-within:border-[#179948] focus-within:ring-2 focus-within:ring-[#179948]/10">
                      <Mail className="h-4 w-4 shrink-0 text-[#849188]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full bg-transparent py-3 text-sm text-[#13261B] outline-none placeholder:text-[#9AA69F]"
                      />
                    </div>
                  </label>
                  <label className="block text-xs font-bold text-[#45574C]">
                    Password
                    <div className="mt-1.5 flex items-center gap-2.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 focus-within:border-[#179948] focus-within:ring-2 focus-within:ring-[#179948]/10">
                      <LockKeyhole className="h-4 w-4 shrink-0 text-[#849188]" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={mode === 'login' ? 'Enter your password' : 'At least 6 characters'}
                        className="w-full bg-transparent py-3 text-sm text-[#13261B] outline-none placeholder:text-[#9AA69F]"
                      />
                    </div>
                  </label>
                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#179948] py-3.5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#13803C] disabled:opacity-60 cursor-pointer"
                  >
                    {loading
                      ? 'Please wait...'
                      : mode === 'login'
                      ? 'Login to Freshzo'
                      : 'Create account'}
                    {!loading && <ChevronRight className="h-4 w-4" />}
                  </button>
                </form>

                <div className="mt-5 flex items-start gap-2 border-t border-[#EDF1EE] pt-4 text-[11px] leading-5 text-[#87948C]">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#179948]" />
                  <p>Your account details are protected and used to manage your Freshzo orders.</p>
                </div>
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}

export function WishlistDrawer({ open, onClose, allProducts }) {
  const { wishlistIds, toggleWishlist, updateCartItem } = useStore();
  if (!open) return null;

  const savedProducts = allProducts.filter((p) => wishlistIds.includes(p._id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-5 py-4 bg-[#0D3B26] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#7EE895]" />
            <h3 className="font-display text-base font-bold">My Wishlist ({wishlistIds.length})</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="text-center py-16 text-xs text-[#68776E]">
              Tap the heart icon on any product to save it here!
            </div>
          ) : (
            savedProducts.map((product) => {
              const v = product.variants[0];
              return (
                <div
                  key={product._id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-[#E2E9E4]"
                >
                  <img src={product.image} alt={product.name} className="w-14 h-14 object-contain" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[#13261B] truncate">{product.name}</div>
                    <div className="text-[11px] text-[#5C6B62]">{v.label}</div>
                    <div className="text-sm font-extrabold text-[#179948] mt-0.5">₹{v.price}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateCartItem(product, v, 1)}
                    className="px-3 py-1.5 rounded-lg bg-[#179948] text-white text-xs font-bold cursor-pointer"
                  >
                    ADD
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id, product.name)}
                    className="p-1.5 text-[#8B9A91] hover:text-[#E53935] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductDetailModal({ product, onClose }) {
  const { cart, updateCartItem } = useStore();
  const [variantIdx, setVariantIdx] = useState(0);
  if (!product) return null;

  const variant = product.variants[variantIdx] || product.variants[0];
  const inCart = cart.find(
    (c) => c.productId === product._id && c.variantLabel === variant.label
  );
  const qty = inCart?.quantity || 0;
  const savings = Math.max(0, variant.mrp - variant.price);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#E2E9E4]">
        <div className="flex justify-end">
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-5 h-5 text-[#5C6B62]" />
          </button>
        </div>
        <div className="flex flex-col sm:flex-row gap-5 items-center">
          <div className="w-44 h-44 bg-[#F8FAF9] border border-[#EBF0EC] rounded-xl flex items-center justify-center p-3 shrink-0">
            <img src={product.image} alt={product.name} className="max-h-36 object-contain" />
          </div>
          <div className="flex-1">
            <span className="text-[11px] font-bold text-[#179948] uppercase">
              {product.subcategory}
            </span>
            <h3 className="font-display text-xl font-extrabold text-[#13261B] mt-0.5">
              {product.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-[#5C6B62] mt-1">
              <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
              <span className="font-bold text-[#13261B]">{product.rating}</span>
              <span>({product.reviewCount} reviews)</span>
            </div>
            <p className="text-xs text-[#5C6B62] mt-2 leading-relaxed">{product.description}</p>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {(product.productTypes || ['Fresh']).map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EEF8F1] text-[#136F3A]"
                >
                  ✓ {tag}
                </span>
              ))}
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F4F7F5] text-[#45574C]">
                ⚡ 30–45 min delivery
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3">
              {product.variants.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setVariantIdx(i)}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer ${
                    i === variantIdx
                      ? 'bg-[#EEF8F1] border-[#179948] text-[#136F3A]'
                      : 'border-[#DCE5DF] text-[#45574C]'
                  }`}
                >
                  {v.label} — ₹{v.price}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-[#13261B]">₹{variant.price}</span>
                  {variant.mrp > variant.price && (
                    <span className="text-sm text-[#8B9A91] line-through">₹{variant.mrp}</span>
                  )}
                </div>
                {savings > 0 && (
                  <div className="text-[11px] font-bold text-[#179948]">
                    You save ₹{savings} ({variant.unitPriceText})
                  </div>
                )}
              </div>

              {!product.inStock ? (
                <button
                  type="button"
                  disabled
                  className="px-5 py-2.5 rounded-xl bg-[#EEF2EF] text-[#7D8C83] text-xs font-bold cursor-not-allowed"
                >
                  OUT OF STOCK
                </button>
              ) : qty === 0 ? (
                <button
                  type="button"
                  onClick={() => updateCartItem(product, variant, 1)}
                  className="px-6 py-2.5 rounded-xl bg-[#179948] hover:bg-[#13803C] text-white text-xs font-bold cursor-pointer"
                >
                  ADD TO CART
                </button>
              ) : (
                <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[#179948] text-white text-sm font-bold">
                  <button
                    type="button"
                    onClick={() => updateCartItem(product, variant, qty - 1)}
                    className="cursor-pointer px-1"
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    type="button"
                    onClick={() => updateCartItem(product, variant, qty + 1)}
                    className="cursor-pointer px-1"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TrackOrderModal({ open, onClose }) {
  const [orderId, setOrderId] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  if (!open) return null;

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    try {
      const res = await apiRequest(`/orders/track/${encodeURIComponent(orderId)}`);
      setResult(res.order);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-[#E2E9E4]">
        <div className="flex items-center justify-between pb-3 border-b border-[#EBF0EC]">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#179948]" />
            <h3 className="font-display text-base font-bold text-[#13261B]">Track Your Order</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer">
            <X className="w-5 h-5 text-[#5C6B62]" />
          </button>
        </div>

        <form onSubmit={handleTrack} className="mt-4 flex gap-2">
          <input
            type="text"
            required
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID (e.g. FZ-123456-789)"
            className="flex-1 border border-[#DCE5DF] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#179948]"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#179948] text-white text-xs font-bold cursor-pointer"
          >
            Track
          </button>
        </form>

        {error && <p className="text-xs text-[#E53935] mt-3">{error}</p>}
        {result && (
          <div className="mt-4 bg-[#EAF6ED] rounded-xl p-4 text-xs space-y-1.5">
            <div className="font-bold text-[#13261B] text-sm">{result.orderNumber}</div>
            <div>
              Status: <strong className="text-[#179948]">{result.status}</strong>
            </div>
            <div>ETA: {result.etaText}</div>
            <div>
              Total: <strong>₹{result.total}</strong> ({result.items.length} items)
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
