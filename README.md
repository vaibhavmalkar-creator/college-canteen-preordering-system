# College Canteen Pre-Ordering System

A full-stack PBL prototype with a React student/admin interface, Express REST API, MongoDB, JWT authentication, menu management, cart, order placement, queue estimate, order tracking and sales summary.

## Requirements
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup
1. Extract the ZIP.
2. Open a terminal in the project folder.
3. Install root and application dependencies:
   ```bash
   npm install
   npm run install:all
   ```
4. Copy `server/.env.example` to `server/.env` and update values if required.
5. Start MongoDB.
6. Create the demo admin and sample menu:
   ```bash
   npm run seed
   ```
7. Start the app:
   ```bash
   npm run dev
   ```
8. Open http://localhost:5173

## Demo admin
- Email: `admin@canteen.com`
- Password: `Admin@123`

Students can register from the website.

## Main features
### Student
- Register and log in
- Browse/search/filter menu items
- Add items to cart and change quantities
- Place orders and receive an order number
- Track status and estimated queue position
- View order history
- Cancel pending orders

### Admin
- Dashboard summary and daily sales
- Add, edit, delete and enable/disable menu items
- View incoming orders
- Accept/reject pending orders
- Move accepted orders through Preparing, Ready and Completed
- View order details

## Project structure
```text
college-canteen-preordering-system/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api.js
│       └── style.css
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── seed.js
│   └── src/
│       ├── server.js
│       ├── middleware/auth.js
│       ├── models/User.js
│       ├── models/Food.js
│       ├── models/Order.js
│       └── routes/
│           ├── auth.js
│           ├── foods.js
│           └── orders.js
└── README.md
```

## Important notes
- This is an educational prototype, not a production payment system.
- Passwords are hashed using bcrypt.
- JWT is used for protected API routes.
- The backend recalculates order totals from database prices; it does not trust totals sent by the browser.
- The queue estimate is a simple demo estimate based on the number of active orders ahead.
- For a real deployment, add HTTPS, stronger validation/rate limiting, secure cookie-based sessions, backups, audit logs and proper role administration.
