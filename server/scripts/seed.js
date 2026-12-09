import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import Product from '../models/Product.js';
import { seedProducts } from '../data/seedProducts.js';

async function runSeed() {
  await connectDB();
  await Product.deleteMany({});
  await Product.insertMany(seedProducts);
  console.log(`Successfully seeded ${seedProducts.length} products.`);
  await disconnectDB();
}

runSeed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
