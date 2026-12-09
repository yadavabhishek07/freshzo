# Freshzo — Fresh Groceries. Happier You. (MERN Stack)

A full-stack **MERN** (MongoDB, Express, React, Node.js) online grocery storefront inspired by the **Freshzo** design system.

## Tech Stack
- **MongoDB + Mongoose**: Product catalog (with multi-pack variants), Users, Persistent Cart & Wishlist, Orders, and Newsletter subscriptions. Includes an automatic `mongodb-memory-server` fallback if local `mongod` is not running.
- **Express + Node.js**: RESTful API with JWT authentication (`bcryptjs` + `jsonwebtoken`), advanced product filtering, pagination, sorting, and order checkout.
- **React 19 + Vite + Tailwind CSS v4**: Pixel-accurate Freshzo storefront featuring the `#0D3B26` deep forest green & `#179948` vibrant produce green palette.

## Features
- **Storefront & Category Navigation**: Sticky announcement bar (`FRESH20` promo), location selector (`Gomti Nagar, Lucknow`), live debounced search, `All Categories` dropdown, horizontal category tabs, and `Explore Fruits & Vegetables` subcategory tiles.
- **Advanced Filtering & Sorting**: Left filter sidebar (Subcategory, Price Range slider & presets, Discount %, Product Type, Rating, Availability) + `Shop Faster` quick chips + `Sort by` + `Load More Products` pagination.
- **Interactive Product Cards**: Pack-size dropdown (`1 kg`, `500 g`, etc.) that dynamically updates price/MRP/unit rate, wishlist heart toggle, and `ADD` button that morphs into an inline quantity stepper.
- **Cart, Promo Codes & Checkout**: Slide-over cart drawer with ₹499 free delivery progress bar, promo codes (`FRESH20` for 20% off, `SAVE50` for ₹50 off above ₹250), payment selection (`UPI`, `VISA`, `Mastercard`, `RuPay`, `COD`), and order tracking (`FZ-...`).
- **Authentication**: Sign up and log in with a personal account, edit profile details, and access database-synced cart, wishlist, and order history.

## Running Locally
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Configure `server/.env` (defaults to `mongodb://127.0.0.1:27017/freshzo` with automatic in-memory MongoDB fallback).
3. Start both backend (`:5000`) and frontend (`:5173`):
   ```bash
   npm run dev
   ```
