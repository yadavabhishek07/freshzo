import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

import { connectDB, isMongoConnected } from './config/db.js';
import { localStore } from './services/dataService.js';
import Product from './models/Product.js';
import { seedProducts } from './data/seedProducts.js';

import productsRouter from './routes/products.js';
import authRouter from './routes/auth.js';
import cartRouter from './routes/cart.js';
import wishlistRouter from './routes/wishlist.js';
import ordersRouter from './routes/orders.js';
import newsletterRouter from './routes/newsletter.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'freshzo-api',
    dbMode: isMongoConnected() ? 'mongodb' : 'local-fallback',
  });
});

app.use('/api/products', productsRouter);
app.use('/api/auth', authRouter);
app.use('/api/cart', cartRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/newsletter', newsletterRouter);

const clientDistPath = path.resolve(__dirname, '../client/dist');
app.use(express.static(clientDistPath));
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

async function ensureInitialSeed() {
  if (isMongoConnected()) {
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany(seedProducts);
      console.log(`Seeded ${seedProducts.length} Freshzo products into MongoDB.`);
    }
  } else {
    localStore.init(seedProducts);
    console.log(`Seeded ${seedProducts.length} Freshzo products into local store.`);
  }
}

connectDB()
  .then(async () => {
    await ensureInitialSeed();
    app.listen(PORT, () => {
      console.log(`Freshzo API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start Freshzo server:', err);
    process.exit(1);
  });
