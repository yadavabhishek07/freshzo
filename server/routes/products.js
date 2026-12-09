import express from 'express';
import Product from '../models/Product.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json(localStore.queryProducts(req.query));
    }

    const {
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
    } = req.query;

    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (subcategory && subcategory !== 'All') filter.subcategory = subcategory;
    if (includeOutOfStock !== 'true') filter.inStock = true;

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { subcategory: regex }, { category: regex }, { description: regex }];
    }

    if (minDiscount) filter.discountPercent = { $gte: Number(minDiscount) };
    if (productTypes) {
      const typesList = String(productTypes).split(',').map((t) => t.trim()).filter(Boolean);
      if (typesList.length > 0) filter.productTypes = { $in: typesList };
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };

    const minP = minPrice !== undefined && minPrice !== '' ? Number(minPrice) : null;
    const maxP = maxPrice !== undefined && maxPrice !== '' ? Number(maxPrice) : null;
    if (minP !== null || maxP !== null) {
      filter['variants.0.price'] = {};
      if (minP !== null) filter['variants.0.price'].$gte = minP;
      if (maxP !== null) filter['variants.0.price'].$lte = maxP;
    }

    if (quickFilter === 'Fresh Today') filter.isFreshToday = true;
    else if (quickFilter === 'Under ₹99') {
      filter['variants.0.price'] = { ...(filter['variants.0.price'] || {}), $lte: 99 };
    } else if (quickFilter === '20%+ OFF') {
      filter.discountPercent = { ...(filter.discountPercent || {}), $gte: 20 };
    } else if (quickFilter === 'Organic') filter.productTypes = 'Organic';
    else if (quickFilter === 'Bestsellers') filter.isBestseller = true;
    else if (quickFilter === 'In Stock') filter.inStock = true;

    let sortObj = { popularityScore: -1, createdAt: 1 };
    if (sort === 'price_asc') sortObj = { 'variants.0.price': 1 };
    else if (sort === 'price_desc') sortObj = { 'variants.0.price': -1 };
    else if (sort === 'discount') sortObj = { discountPercent: -1, popularityScore: -1 };
    else if (sort === 'rating') sortObj = { rating: -1, reviewCount: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limitNum).lean(),
      Product.countDocuments(filter),
    ]);

    const facetMatch = {};
    if (category && category !== 'All') facetMatch.category = category;
    const subcategoryCountsRaw = await Product.aggregate([
      { $match: facetMatch },
      { $group: { _id: '$subcategory', count: { $sum: 1 } } },
    ]);

    const subcategoryCounts = {};
    for (const row of subcategoryCountsRaw) subcategoryCounts[row._id] = row.count;

    res.json({
      products,
      total,
      page: pageNum,
      limit: limitNum,
      hasMore: skip + products.length < total,
      subcategoryCounts,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load products.', error: err.message });
  }
});

router.get('/categories', async (_req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.json({ categories: localStore.getCategories() });
    }
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);
    res.json({ categories: counts.map((c) => ({ name: c._id, count: c.count })) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load categories.', error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const product = isMongoConnected()
      ? await Product.findById(req.params.id).lean()
      : localStore.findProductById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load product.', error: err.message });
  }
});

export default router;
