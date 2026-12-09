import express from 'express';
import Newsletter from '../models/Newsletter.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const email = (req.body.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }

    if (!isMongoConnected()) {
      const result = localStore.subscribeNewsletter(email);
      if (result.alreadySubscribed) {
        return res.json({ message: 'You are already subscribed to Freshzo updates!', alreadySubscribed: true });
      }
      return res.status(201).json({ message: 'Subscribed! Welcome to Freshzo fresh deals.' });
    }

    const existing = await Newsletter.findOne({ email });
    if (existing) {
      return res.json({ message: 'You are already subscribed to Freshzo updates!', alreadySubscribed: true });
    }

    await Newsletter.create({ email });
    res.status(201).json({ message: 'Subscribed! Welcome to Freshzo fresh deals.' });
  } catch (err) {
    res.status(500).json({ message: 'Subscription failed.', error: err.message });
  }
});

export default router;
