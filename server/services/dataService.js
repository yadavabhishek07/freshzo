import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.resolve(__dirname, '../data/local-db.json');

const state = {
  products: [],
  users: [],
  orders: [],
  newsletters: [],
  initialized: false,
};

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function loadFromDisk() {
  if (state.initialized) return;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      state.products = raw.products || [];
      state.users = raw.users || [];
      state.orders = raw.orders || [];
      state.newsletters = raw.newsletters || [];
    }
  } catch {
    // start fresh
  }
  state.initialized = true;
}

function saveToDisk() {
  try {
    fs.writeFileSync(
      DB_FILE,
      JSON.stringify(
        {
          products: state.products,
          users: state.users,
          orders: state.orders,
          newsletters: state.newsletters,
        },
        null,
        2
      )
    );
  } catch {
    // ignore disk write issues
  }
}

export const localStore = {
  init(seedProducts, demoUser) {
    loadFromDisk();
    if (state.products.length === 0) {
      state.products = seedProducts.map((p) => ({
        ...p,
        _id: genId(),
        createdAt: new Date().toISOString(),
      }));
    }
    if (demoUser && !state.users.some((u) => u.email === demoUser.email)) {
      state.users.push({
        _id: genId(),
        wishlist: [],
        cart: [],
        ...demoUser,
        createdAt: new Date().toISOString(),
      });
    }
    saveToDisk();
  },

  queryProducts({
    category = 'Fruits & Vegetables',
    subcategory = 'All',
    search = '',
    minPrice,
    maxPrice,
    minDiscount,
    productTypes,
    minRating,
    includeOutOfStock = 'false',
    quickFilter = 'All',
    sort = 'popularity',
    page = '1',
    limit = '24',
  }) {
    loadFromDisk();
    let list = [...state.products];

    // Compute subcategory counts for active category before subcategory filter
    const categoryPool =
      category && category !== 'All' ? list.filter((p) => p.category === category) : list;
    const subcategoryCounts = {};
    for (const p of categoryPool) {
      subcategoryCounts[p.subcategory] = (subcategoryCounts[p.subcategory] || 0) + 1;
    }

    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (subcategory && subcategory !== 'All') {
      list = list.filter((p) => p.subcategory === subcategory);
    }
    if (includeOutOfStock !== 'true') {
      list = list.filter((p) => p.inStock);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }
    if (minDiscount) {
      list = list.filter((p) => p.discountPercent >= Number(minDiscount));
    }
    if (productTypes) {
      const typesList = String(productTypes)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      if (typesList.length > 0) {
        list = list.filter((p) => (p.productTypes || []).some((t) => typesList.includes(t)));
      }
    }
    if (minRating) {
      list = list.filter((p) => p.rating >= Number(minRating));
    }
    const minP = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
    const maxP = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;
    if (minP !== null) {
      list = list.filter((p) => (p.variants[0]?.price ?? 0) >= minP);
    }
    if (maxP !== null) {
      list = list.filter((p) => (p.variants[0]?.price ?? 0) <= maxP);
    }

    if (quickFilter === 'Fresh Today') {
      list = list.filter((p) => p.isFreshToday);
    } else if (quickFilter === 'Under ₹99') {
      list = list.filter((p) => (p.variants[0]?.price ?? 0) <= 99);
    } else if (quickFilter === '20%+ OFF') {
      list = list.filter((p) => p.discountPercent >= 20);
    } else if (quickFilter === 'Organic') {
      list = list.filter((p) => (p.productTypes || []).includes('Organic'));
    } else if (quickFilter === 'Bestsellers') {
      list = list.filter((p) => p.isBestseller);
    } else if (quickFilter === 'In Stock') {
      list = list.filter((p) => p.inStock);
    }

    if (sort === 'price_asc') {
      list.sort((a, b) => a.variants[0].price - b.variants[0].price);
    } else if (sort === 'price_desc') {
      list.sort((a, b) => b.variants[0].price - a.variants[0].price);
    } else if (sort === 'discount') {
      list.sort((a, b) => b.discountPercent - a.discountPercent || b.popularityScore - a.popularityScore);
    } else if (sort === 'rating') {
      list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    } else {
      list.sort((a, b) => b.popularityScore - a.popularityScore);
    }

    const total = list.length;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;
    const products = list.slice(skip, skip + limitNum);

    return {
      products,
      total,
      page: pageNum,
      limit: limitNum,
      hasMore: skip + products.length < total,
      subcategoryCounts,
    };
  },

  getCategories() {
    loadFromDisk();
    const map = {};
    for (const p of state.products) {
      map[p.category] = (map[p.category] || 0) + 1;
    }
    return Object.entries(map)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  },

  findProductById(id) {
    loadFromDisk();
    return state.products.find((p) => p._id === id) || null;
  },

  findUserByEmail(email) {
    loadFromDisk();
    return state.users.find((u) => u.email === email.toLowerCase().trim()) || null;
  },

  findUserById(id) {
    loadFromDisk();
    return state.users.find((u) => u._id === id) || null;
  },

  createUser(data) {
    loadFromDisk();
    const user = {
      _id: genId(),
      wishlist: [],
      cart: [],
      ...data,
      email: data.email.toLowerCase().trim(),
      createdAt: new Date().toISOString(),
    };
    state.users.push(user);
    saveToDisk();
    return user;
  },

  updateUser(id, updater) {
    loadFromDisk();
    const user = state.users.find((u) => u._id === id);
    if (!user) return null;
    updater(user);
    saveToDisk();
    return user;
  },

  createOrder(orderData) {
    loadFromDisk();
    const order = {
      _id: genId(),
      ...orderData,
      createdAt: new Date().toISOString(),
    };
    state.orders.unshift(order);
    saveToDisk();
    return order;
  },

  getOrdersByUser(userId) {
    loadFromDisk();
    return state.orders.filter((o) => o.user === userId);
  },

  findOrderByNumber(orderNumber) {
    loadFromDisk();
    return state.orders.find((o) => o.orderNumber === orderNumber) || null;
  },

  subscribeNewsletter(email) {
    loadFromDisk();
    const normalized = email.toLowerCase().trim();
    if (state.newsletters.includes(normalized)) {
      return { alreadySubscribed: true };
    }
    state.newsletters.push(normalized);
    saveToDisk();
    return { alreadySubscribed: false };
  },
};
