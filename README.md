# CampusBite — College Canteen Pre-Ordering System

A full-stack college canteen pre-ordering web application built with **HTML, CSS & JavaScript** (`frontend/`), **Express** (`backend/`), and **XAMPP MySQL / phpMyAdmin** (`database/`).

## Requirements
- Node.js 18+
- XAMPP (Apache + MySQL running on port `3306`)

## Setup & Run
1. Install backend dependencies (`node_modules` are excluded to keep the project lightweight; the frontend uses plain HTML/CSS/JS with no build step or dependencies):
   ```bash
   npm run install:all
   ```
2. Start **Apache** and **MySQL** in the **XAMPP Control Panel**.
3. Check `backend/.env`:
   ```env
   PORT=5000
   MYSQL_HOST=127.0.0.1
   MYSQL_PORT=3306
   MYSQL_USER=root
   MYSQL_PASSWORD=
   MYSQL_DATABASE=college_canteen
   JWT_SECRET=replace_this_with_a_long_random_secret
   CLIENT_ORIGIN=http://localhost:5000
   ```
4. Import `database/database.sql` in **phpMyAdmin** (`http://localhost/phpmyadmin`) — or run `npm run seed` (`backend/server.js` also auto-creates tables and seeds data on startup).
5. Start the server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5000` in your browser (or open `frontend/index.html` via VS Code Live Server / XAMPP).

## Project Structure
```text
college-canteen-preordering-system/
├── README.md
├── package.json
├── frontend/                      # Multi-page HTML & CSS frontend
│   ├── index.html                 # Home & Menu page + Dish Quick-View modal
│   ├── login.html                 # Student / Admin Login page
│   ├── register.html              # Student Registration page
│   ├── cart.html                  # Cart, Promo Coupons & Checkout page
│   ├── orders.html                # My Orders, Live Tracker, Ratings & Receipt
│   ├── admin.html                 # Admin KitchenDesk Orders & Menu Management
│   ├── style.css                  # Shared responsive stylesheet
│   ├── favicon.svg
│   └── images/                    # Local dish photos
├── backend/                       # Express + MySQL backend
│   ├── .env
│   ├── package.json
│   └── server.js                  # Express API + MySQL layer (single file)
└── database/                      # MySQL database files
    └── database.sql               # Schema + 26 dishes + default admin account
```
