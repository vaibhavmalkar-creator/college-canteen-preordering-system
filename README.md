# CampusBite — College Canteen Pre-Ordering System

A full-stack college canteen pre-ordering web application built with **React**, **Express**, and **MongoDB** (with automatic offline local JSON storage fallback in `server/data/db.json`).

## Requirements
- Node.js 18+
- MongoDB running locally (optional — automatically falls back to local JSON storage if MongoDB is offline)

## Setup & Run
1. Install dependencies:
   ```bash
   npm install
   npm run install:all
   ```
2. Copy `server/.env.example` to `server/.env`.
3. Seed the admin account and 26 menu items:
   ```bash
   npm run seed
   ```
4. Start both frontend and backend servers:
   ```bash
   npm run dev
   ```
5. Open http://localhost:5173

## Key Features
### Student
- Register and log in (with Student / Admin login switcher)
- Browse, search, filter, sort, and favorite 26 dishes across Snacks, Meals, Drinks, Desserts, and Combos
- Customize orders, add to cart, choose pickup time slots, and apply promo coupons (`CAMPUS10`, `BREAK20`, `COMBO15`)
- Track live order status (`PENDING` → `ACCEPTED` → `PREPARING` → `READY` → `COMPLETED`) and queue wait time
- Cancel pending orders, print token receipts, reorder past meals, and submit 5-star ratings

### Admin
- Dashboard summary: today's orders, active queue, daily sales, average customer rating, and top-selling items
- Filter/search incoming orders and advance order status (`Accept`, `Reject`, `Start preparing`, `Mark ready`, `Complete`)
- Add, edit, delete, and toggle availability of menu items

## Project Structure
```text
college-canteen-preordering-system/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/                # Local dish photos and fallback SVG
│   └── src/
│       ├── main.jsx               # React entry point
│       ├── App.jsx                # Router and shared cart/user state
│       ├── api.js                 # Axios API client with JWT interceptor
│       ├── style.css              # Responsive stylesheet
│       ├── data/menuData.js       # Constants, pickup slots, fallback menu
│       ├── components/Navbar.jsx  # Brand logo, header, mobile nav
│       └── pages/
│           ├── MenuPage.jsx       # Hero showcase, menu filters, dish modal
│           ├── AuthPage.jsx       # Student / Admin login and registration
│           ├── CartPage.jsx       # Cart, promo coupons, checkout
│           ├── OrdersPage.jsx     # Live tracking, ratings, receipts
│           └── AdminPage.jsx      # Kitchen orders and menu CRUD
└── server/
    ├── package.json
    ├── .env.example
    ├── seed.js                    # Database seeder (admin + 26 dishes)
    └── src/
        ├── server.js              # Express server entry point
        ├── db/database.js         # MongoDB connection + JSON fallback
        ├── middleware/auth.js     # JWT protect & adminOnly middleware
        ├── models/
        │   ├── User.js
        │   ├── Food.js
        │   └── Order.js
        └── routes/
            ├── auth.js            # /api/auth (register, login)
            ├── foods.js           # /api/foods (menu CRUD)
            └── orders.js          # /api/orders (checkout, coupons, tracking, stats)
```
