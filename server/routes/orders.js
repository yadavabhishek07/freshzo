import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { isMongoConnected } from '../config/db.js';
import { localStore } from '../services/dataService.js';
import { optionalAuth, protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/', optionalAuth, async (req, res) => {
  try {
    const {
      items = [],
      customerName,
      phone,
      deliveryAddress,
      cityArea = 'Gomti Nagar, Lucknow',
      paymentMethod = 'Razorpay',
      promoCode = '',
    } = req.body;

    if (!['Razorpay', 'COD'].includes(paymentMethod)) {
      return res.status(400).json({ message: 'Choose a supported payment method.' });
    }
    if (!items.length) return res.status(400).json({ message: 'Your cart is empty.' });
    if (!customerName?.trim() || !phone?.trim() || !deliveryAddress?.trim()) {
      return res.status(400).json({ message: 'Name, phone, and delivery address are required.' });
    }

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = isMongoConnected()
        ? await Product.findById(item.productId).lean()
        : localStore.findProductById(item.productId);
      if (!product) continue;
      const variant =
        product.variants.find((v) => v.label === item.variantLabel) || product.variants[0];
      const qty = Math.max(1, Number(item.quantity) || 1);
      subtotal += variant.price * qty;
      verifiedItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        variantLabel: variant.label,
        price: variant.price,
        mrp: variant.mrp,
        quantity: qty,
      });
    }

    if (!verifiedItems.length) {
      return res.status(400).json({ message: 'No valid products found in order.' });
    }

    const code = promoCode.trim().toUpperCase();
    let discount = 0;
    if (code === 'FRESH20') discount = Math.round(subtotal * 0.2);
    else if (code === 'SAVE50' && subtotal >= 250) discount = 50;

    const discountedSubtotal = Math.max(0, subtotal - discount);
    const deliveryFee = discountedSubtotal >= 499 ? 0 : 29;
    const total = discountedSubtotal + deliveryFee;
    const orderNumber = `FZ-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const orderPayload = {
      orderNumber,
      user: req.user?._id || null,
      customerName: customerName.trim(),
      phone: phone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      cityArea,
      paymentMethod,
      promoCode: code,
      items: verifiedItems,
      subtotal,
      discount,
      deliveryFee,
      total,
      status: 'Confirmed',
      etaText: '30 – 45 mins',
    };

    const order = isMongoConnected()
      ? await Order.create(orderPayload)
      : localStore.createOrder(orderPayload);

    if (req.user) {
      if (isMongoConnected()) {
        await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
      } else {
        localStore.updateUser(req.user._id, (u) => {
          u.cart = [];
        });
      }
    }

    res.status(201).json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to place order.', error: err.message });
  }
});

router.get('/', protect, async (req, res) => {
  try {
    const orders = isMongoConnected()
      ? await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean()
      : localStore.getOrdersByUser(req.user._id);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders.', error: err.message });
  }
});

router.get('/track/:orderNumber', async (req, res) => {
  try {
    const order = isMongoConnected()
      ? await Order.findOne({ orderNumber: req.params.orderNumber.trim() }).lean()
      : localStore.findOrderByNumber(req.params.orderNumber.trim());
    if (!order) {
      return res.status(404).json({ message: 'Order not found. Check your order ID.' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: 'Failed to track order.', error: err.message });
  }
});

export default router;
