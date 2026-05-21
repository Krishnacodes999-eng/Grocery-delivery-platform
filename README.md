# 🥦 FreshCart — Online Grocery Delivery Platform

A full-stack MERN application for real-time grocery delivery with role-based access, Socket.IO live tracking, inventory expiry management, and analytics dashboards.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Redux Toolkit, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-Time | Socket.IO |
| Auth | JWT + bcryptjs |
| Deployment | Vercel (frontend), Render (backend), MongoDB Atlas (DB) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Git

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd grocery-delivery-platform
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev
```

### 3. Seed the Database

```bash
# In backend folder (with .env configured):
node seed.js
```

This creates demo users and 12 sample products.

### 4. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Edit VITE_API_URL if needed
npm run dev
```

Visit: **http://localhost:5173**

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@freshcart.com | admin123 |
| Delivery Partner | partner@freshcart.com | partner123 |
| Customer | customer@freshcart.com | customer123 |

---

## 🎭 User Roles

### Customer
- Browse & search products with filters
- Add to cart, update quantities
- Checkout with delivery address
- Track order status in **real-time** via WebSocket

### Delivery Partner
- View assigned orders
- Update order status (Packed → Shipped → Out for Delivery → Delivered)
- Status broadcasts instantly to the waiting customer

### Admin
- Full CRUD on products (with batch/expiry tracking)
- Expiry Audit with **Expiry Risk Factor (ERF)** calculations
- Quick-apply discounts to near-expiry batches
- Sales & order statistics dashboard

---

## 📡 API Endpoints

### Auth `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /register | Public | Register new user |
| POST | /login | Public | Login & get JWT |
| GET | /me | Private | Get current user |

### Products `/api/products`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | / | Public | List products (paginated, filterable) |
| GET | /:id | Public | Get single product |
| POST | / | Admin | Create product |
| PUT | /:id | Admin | Update product |
| DELETE | /:id | Admin | Delete product |
| PATCH | /:id/discount | Admin | Apply discount |
| GET | /expiry-audit | Admin | Expiry risk report |
| GET | /admin-stats | Admin | Inventory stats |

### Orders `/api/orders`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | / | Customer | Place order |
| GET | /my-orders | Customer | Customer's orders |
| GET | /:id | Private | Order details |
| GET | /all | Admin | All orders |
| GET | /partner-orders | Partner | Assigned deliveries |
| PATCH | /:id/status | Partner/Admin | Update order status |
| GET | /admin-stats | Admin | Revenue & order stats |

---

## 🔌 Socket.IO Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinOrderRoom` | Client → Server | Join a specific order's room |
| `updateOrderStatus` | Client → Server | Partner updates status |
| `orderStatusChanged` | Server → Client | Broadcast status update |
| `inventoryUpdate` | Client → Server | Stock change notification |
| `stockChanged` | Server → All | Broadcast stock update |

---

## 📐 Key Formulas

### Expiry Risk Factor (ERF)
```
ERF = Current Stock Quantity / Days Remaining until Expiration
```
Higher ERF = urgent discount recommended.

---

## 📁 Project Structure

```
grocery-delivery-platform/
├── backend/
│   ├── config/db.js
│   ├── middleware/authMiddleware.js
│   ├── models/           # User, Product, Order
│   ├── controllers/      # auth, product, order
│   ├── routes/           # authRoutes, productRoutes, orderRoutes
│   ├── sockets/socketHandler.js
│   ├── seed.js           # Demo data seeder
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/   # Navbar, ProductCard, ProtectedRoute, StatusTimeline
    │   ├── pages/        # Home, Login, Register, Cart, OrderTracking, MyOrders, PartnerPanel, AdminInventory
    │   ├── store/        # Redux: authSlice, cartSlice, store
    │   └── services/api.js
    ├── index.html
    └── vite.config.js
```

---

## 🌐 Deployment

### Frontend (Vercel)
```bash
cd frontend && npm run build
# Deploy dist/ folder to Vercel
# Set VITE_API_URL and VITE_SOCKET_URL env vars
```

### Backend (Render)
```bash
# Push backend to GitHub
# Connect to Render as Web Service
# Set env vars: PORT, MONGO_URI, JWT_SECRET, CLIENT_URL
```

---

## 🎬 Demo Flow (for video/interview)

1. Open **two browser windows**
2. **Window 1** — Login as Customer → browse → add to cart → checkout → open order tracker
3. **Window 2** — Login as Delivery Partner → see the order → click "Mark as Packed" → "Mark as Shipped" → etc.
4. Watch **Window 1** update the progress bar in real-time without refresh ✨
5. **Admin window** — show the Expiry tab with ERF scores and the quick-discount button

---

## 📝 Notes

- Cart persists in `localStorage` across page refreshes
- Passwords hashed with bcryptjs (10 salt rounds)
- JWT tokens expire in 7 days
- All sensitive config in `.env` — never commit real credentials
- Mock payment: orders are placed instantly without real payment gateway
