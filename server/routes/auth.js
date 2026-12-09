import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';
import { protect, signToken } from '../middleware/auth.js';

const router = express.Router();

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
  location: user.location,
  wishlist: user.wishlist || [],
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, location } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return res.status(400).json({ message: 'Name, valid email, and password (6+ chars) are required.' });
    }

    const existing = isMongoConnected()
      ? await User.findOne({ email: email.toLowerCase().trim() })
      : localStore.findUserByEmail(email);

    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userPayload = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      phone: phone?.trim() || '',
      location: location || 'Gomti Nagar, Lucknow',
    };

    const user = isMongoConnected()
      ? await User.create(userPayload)
      : localStore.createUser(userPayload);

    const token = signToken(user._id);
    res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed.', error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = isMongoConnected()
      ? await User.findOne({ email: email.toLowerCase().trim() })
      : localStore.findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Login failed.', error: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/profile', protect, async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
    const location = typeof req.body.location === 'string' ? req.body.location.trim() : '';

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !location) {
      return res.status(400).json({ message: 'Name, valid email, and delivery location are required.' });
    }

    const existing = isMongoConnected()
      ? await User.findOne({ email, _id: { $ne: req.user._id } })
      : localStore.findUserByEmail(email);
    if (existing && String(existing._id) !== String(req.user._id)) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    if (isMongoConnected()) {
      req.user.name = name;
      req.user.email = email;
      req.user.phone = phone;
      req.user.location = location;
      await req.user.save();
      return res.json({ user: sanitizeUser(req.user) });
    }

    const updated = localStore.updateUser(req.user._id, (user) => {
      user.name = name;
      user.email = email;
      user.phone = phone;
      user.location = location;
    });
    if (!updated) {
      return res.status(404).json({ message: 'User account not found.' });
    }
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update profile.', error: err.message });
  }
});

router.patch('/location', protect, async (req, res) => {
  try {
    const { location } = req.body;
    if (!location?.trim()) {
      return res.status(400).json({ message: 'Location is required.' });
    }
    if (isMongoConnected()) {
      req.user.location = location.trim();
      await req.user.save();
      return res.json({ user: sanitizeUser(req.user) });
    }
    const updated = localStore.updateUser(req.user._id, (u) => {
      u.location = location.trim();
    });
    res.json({ user: sanitizeUser(updated) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update location.', error: err.message });
  }
});

export default router;
