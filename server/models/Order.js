import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    variantLabel: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    deliveryAddress: { type: String, required: true },
    cityArea: { type: String, default: 'Gomti Nagar, Lucknow' },
    paymentMethod: {
      type: String,
      enum: ['Razorpay', 'COD'],
      default: 'Razorpay',
    },
    promoCode: { type: String, default: '' },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['Confirmed', 'Packing', 'Out for Delivery', 'Delivered'],
      default: 'Confirmed',
    },
    etaText: { type: String, default: '30 – 45 mins' },
  },
  { timestamps: true }
);

export default mongoose.model('Order', orderSchema);
