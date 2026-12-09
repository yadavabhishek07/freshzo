import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';

const router = express.Router();

async function formatCart(userId) {
  if (isMongoConnected()) {
    const user = await User.findById(userId).populate('cart.product').lean();
    if (!user) return [];
    return (user.cart || [])
      .filter((item) => item.product)
      .map((item) => {
        const variant =
          item.product.variants.find((v) => v.label === item.variantLabel) ||
          item.product.variants[0];
        return {
          productId: item.product._id,
          name: item.product.name,
          image: item.product.image,
          category: item.product.category,
          subcategory: item.product.subcategory,
          variantLabel: variant.label,
          price: variant.price,
          mrp: variant.mrp,
          unitPriceText: variant.unitPriceText,
          quantity: item.quantity,
        };
      });
  }

  const user = localStore.findUserById(userId);
  if (!user) return [];
  return (user.cart || [])
    .map((item) => {
      const product = localStore.findProductById(item.product);
      if (!product) return null;
      const variant =
        product.variants.find((v) => v.label === item.variantLabel) || product.variants[0];
      return {
        productId: product._id,
        name: product.name,
        image: product.image,
        category: product.category,
        subcategory: product.subcategory,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        unitPriceText: variant.unitPriceText,
        quantity: item.quantity,
      };
    })
    .filter(Boolean);
}

router.get('/', protect, async (req, res) => {
  const items = await formatCart(req.user._id);
  res.json({ items });
});

router.post('/sync', protect, async (req, res) => {
  try {
    const { items = [] } = req.body;
    const applySync = (cartArr) => {
      for (const incoming of items) {
        if (!incoming.productId || !incoming.variantLabel) continue;
        const idx = cartArr.findIndex(
          (c) =>
            String(c.product) === String(incoming.productId) &&
            c.variantLabel === incoming.variantLabel
        );
        const qty = Math.max(1, Number(incoming.quantity) || 1);
        if (idx > -1) cartArr[idx].quantity = Math.max(cartArr[idx].quantity, qty);
        else cartArr.push({ product: incoming.productId, variantLabel: incoming.variantLabel, quantity: qty });
      }
    };

    if (isMongoConnected()) {
      const user = await User.findById(req.user._id);
      applySync(user.cart);
      await user.save();
    } else {
      localStore.updateUser(req.user._id, (u) => applySync(u.cart));
    }

    const formatted = await formatCart(req.user._id);
    res.json({ items: formatted });
  } catch (err) {
    res.status(500).json({ message: 'Failed to sync cart.', error: err.message });
  }
});

router.put('/', protect, async (req, res) => {
  try {
    const { productId, variantLabel, quantity } = req.body;
    const applyUpdate = (cartArr) => {
      const idx = cartArr.findIndex(
        (c) => String(c.product) === String(productId) && c.variantLabel === variantLabel
      );
      if (quantity <= 0) {
        if (idx > -1) cartArr.splice(idx, 1);
      } else if (idx > -1) {
        cartArr[idx].quantity = quantity;
      } else {
        cartArr.push({ product: productId, variantLabel, quantity });
      }
    };

    if (isMongoConnected()) {
      const user = await User.findById(req.user._id);
      applyUpdate(user.cart);
      await user.save();
    } else {
      localStore.updateUser(req.user._id, (u) => applyUpdate(u.cart));
    }

    const formatted = await formatCart(req.user._id);
    res.json({ items: formatted });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update cart.', error: err.message });
  }
});

router.delete('/', protect, async (req, res) => {
  try {
    if (isMongoConnected()) {
      const user = await User.findById(req.user._id);
      user.cart = [];
      await user.save();
    } else {
      localStore.updateUser(req.user._id, (u) => {
        u.cart = [];
      });
    }
    res.json({ items: [] });
  } catch (err) {
    res.status(500).json({ message: 'Failed to clear cart.', error: err.message });
  }
});

export default router;
