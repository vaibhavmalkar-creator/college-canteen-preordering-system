# CampusBite — College Canteen Pre-Ordering System

A full-stack college canteen pre-ordering web application built with **React**, **Express**, and **XAMPP MySQL (phpMyAdmin)**.

## Requirements
- Node.js 18+
- XAMPP (Apache + MySQL running on port `3306`)

## Setup & Run
1. Install dependencies (`node_modules` are excluded to keep the project lightweight):
   ```bash
   npm install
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
   CLIENT_ORIGIN=http://localhost:5173
   ```
4. Import `database/database.sql` in **phpMyAdmin** (`http://localhost/phpmyadmin`) — or run `npm run seed` (`backend/server.js` also auto-creates tables and seeds data on startup).
5. Start both frontend and backend servers:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:5173` in your browser.

## Project Structure
```text
college-canteen-preordering-system/
├── README.md
├── package.json
├── frontend/                      # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/                # Local dish photos
│   └── src/
│       ├── App.jsx                # Complete React frontend (single file)
│       └── style.css              # Responsive stylesheet
├── backend/                       # Express + MySQL backend
│   ├── .env
│   ├── package.json
│   └── server.js                  # Complete Express API + MySQL layer (single file)
└── database/                      # MySQL database files
    └── database.sql               # Schema + sample 26 dishes + admin user
```
