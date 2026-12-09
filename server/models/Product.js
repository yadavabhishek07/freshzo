import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    unitPriceText: { type: String, required: true },
    stock: { type: Number, default: 50 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, required: true, index: true },
    subcategory: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    image: { type: String, required: true },
    variants: { type: [variantSchema], required: true },
    badge: {
      text: { type: String, default: '' },
      type: {
        type: String,
        enum: ['discount', 'bestseller', 'fresh', 'new', ''],
        default: '',
      },
    },
    discountPercent: { type: Number, default: 0, index: true },
    productTypes: {
      type: [String],
      enum: ['Fresh', 'Organic', 'Seasonal', 'Imported', 'Local'],
      default: ['Fresh'],
      index: true,
    },
    rating: { type: Number, default: 4.5, min: 0, max: 5, index: true },
    reviewCount: { type: Number, default: 120 },
    isFreshToday: { type: Boolean, default: false, index: true },
    isBestseller: { type: Boolean, default: false, index: true },
    inStock: { type: Boolean, default: true, index: true },
    popularityScore: { type: Number, default: 50, index: true },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', category: 'text', subcategory: 'text', description: 'text' });

export default mongoose.model('Product', productSchema);
