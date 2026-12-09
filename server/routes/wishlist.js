import express from 'express';
import { protect } from '../middleware/auth.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  if (isMongoConnected()) {
    const user = await User.findById(req.user._id).populate('wishlist').lean();
    return res.json({ items: user?.wishlist || [] });
  }
  const user = localStore.findUserById(req.user._id);
  const items = (user?.wishlist || [])
    .map((id) => localStore.findProductById(id))
    .filter(Boolean);
  res.json({ items });
});

router.post('/toggle', protect, async (req, res) => {
  try {
    const { productId } = req.body;
    if (isMongoConnected()) {
      const user = await User.findById(req.user._id);
      const idx = user.wishlist.findIndex((id) => id.toString() === productId);
      if (idx > -1) user.wishlist.splice(idx, 1);
      else user.wishlist.push(productId);
      await user.save();
      return res.json({ wishlist: user.wishlist });
    }
    const updated = localStore.updateUser(req.user._id, (u) => {
      const idx = u.wishlist.findIndex((id) => String(id) === String(productId));
      if (idx > -1) u.wishlist.splice(idx, 1);
      else u.wishlist.push(productId);
    });
    res.json({ wishlist: updated.wishlist });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update wishlist.', error: err.message });
  }
});

export default router;
