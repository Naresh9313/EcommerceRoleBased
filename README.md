# NareshPrajapati — Role-Based E-Commerce Platform

A complete full-stack, role-based e-commerce web application built with **React.js (JavaScript)**, **Node.js**, **Express.js**, and **MongoDB**, featuring **Cloudinary** image uploads and **Razorpay (Test Mode)** checkout.

---

## 1. Tech Stack

- **Frontend:** React.js (Vite, pure JavaScript `.jsx`/`.js` — no TypeScript), React Router, Axios, Lucide Icons, React Hot Toast
- **Backend:** Node.js, Express.js (pure JavaScript — no TypeScript), Mongoose, JWT, Bcryptjs, Multer, Helmet, CORS
- **Database:** MongoDB (Mongoose ODM)
- **Media Storage:** Cloudinary (`multer` memory storage + `cloudinary.uploader.upload_stream` — no raw files saved on server)
- **Payments:** Razorpay Checkout (Test Mode with HMAC-SHA256 backend signature verification)
- **Deployment Targets:** Render (Backend) + Vercel (Frontend)

---

## 2. Live URLs (Update After Deployment)

- **Live Frontend (Vercel):** `https://your-app.vercel.app`
- **Live Backend (Render):** `https://your-backend.onrender.com`

---

## 3. Test Login Credentials (Seeded)

Run `npm run seed` inside `backend/` to populate these accounts and sample products:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password@123` |
| **Sales Person** | `sales@example.com` | `Password@123` |
| **Sales Person 2** | `sales2@example.com` | `Password@123` |
| **User** | `user@example.com` | `Password@123` |

---

## 4. Environment Variables

Refer to `.env.example`, `backend/.env.example`, and `frontend/.env.example`.

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_secret
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

---

## 5. Local Setup & Installation

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd "Ecommerce Project(Role Based)"
```

### 2. Setup Backend
```bash
cd backend
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, Cloudinary, and Razorpay test credentials in backend/.env
npm install
npm run seed
npm run dev
```

### 3. Setup Frontend
```bash
cd ../frontend
cp .env.example .env
# Set VITE_API_URL and VITE_RAZORPAY_KEY_ID in frontend/.env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` and Backend runs at `http://localhost:5000`.

### 4. Run Backend Integration Tests
```bash
cd backend
npm test
```

---

## 6. Feature Completion Summary

| Feature | What Was Implemented | How It Works | Assumptions / Limitations |
| :--- | :--- | :--- | :--- |
| **Authentication** | Register, login, session verification (`/api/auth/me`) | Passwords hashed via `bcryptjs` pre-save hook; JWT issued on login/register and verified by `protect` middleware. | Public registration only permits `user` and `salesperson` roles; `admin` creation is restricted (`403`). |
| **Role-Based Access (RBAC)** | Middleware & ownership checks for `admin`, `salesperson`, and `user` | `authorize(...roles)` blocks unauthorized roles with `403`. Product edit/delete verifies `product.seller === req.user._id` unless `admin`. | Requires valid Bearer JWT header on protected routes. |
| **Product CRUD & Cloudinary** | Public search/filter/sort + protected create/update/delete | `multer` buffers uploaded image in memory and streams directly to Cloudinary; only `secure_url` & `public_id` are saved in MongoDB. | Requires valid Cloudinary credentials in `backend/.env` for live uploads. |
| **Search & Filters** | Keyword search, category filter, min/max price range, price/date sorting | React storefront debounces filter inputs and queries `/api/products` query parameters backed by MongoDB filters. | Pagination defaults to 20 items per request. |
| **Wishlist & Cart** | Add/remove wishlist, add to cart, +/- quantity, clear cart, live badge count | Stored persistently per user in MongoDB (`Cart` and `Wishlist` collections) and synced via `StoreContext`. | Stock availability is validated on add/update and again at checkout. |
| **Razorpay Checkout** | Test-mode order creation + HMAC-SHA256 signature verification | Backend calculates total from DB cart, creates Razorpay order, verifies `razorpay_order_id\|razorpay_payment_id` signature with `crypto.timingSafeEqual`, creates `Order`, decrements stock, and clears cart. | Operates in Razorpay Test Mode using `rzp_test_*` keys. |
| **Role Dashboards** | User Order History, Seller Hub, and Admin Control Panel | Users see their orders; Sales Persons manage only their products & view orders filtered to their items; Admins manage all users/roles, all products, all orders, and view sales stats. | Admin cannot demote or delete their own currently logged-in account. |
| **Deployment Ready** | Render (`render.yaml`) + Vercel (`frontend/vercel.json`) configs | Backend uses `npm install` / `npm start` on Render; Frontend uses Vite build + SPA rewrite rules on Vercel. | Live URLs must be configured in `CLIENT_URL` (Render) and `VITE_API_URL` (Vercel). |

---

## 7. Deployment Guide (Render + Vercel)

### Backend on Render
1. Create a new **Web Service** on Render connected to your GitHub repository.
2. Set **Root Directory** to `backend`.
3. **Build Command:** `npm install`
4. **Start Command:** `npm start`
5. Add all variables from `backend/.env.example` in Render **Environment** settings (set `CLIENT_URL` to your Vercel URL).

### Frontend on Vercel
1. Import the GitHub repository in Vercel.
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add `VITE_API_URL` (pointing to `https://<your-render-service>.onrender.com/api`) and `VITE_RAZORPAY_KEY_ID`.
4. Deploy — `frontend/vercel.json` handles client-side React Router rewrites.

---

## 8. Screenshots

> Add screenshots of your live deployed application here after deployment:
> 1. Storefront & Search/Filters
> 2. Cart & Razorpay Test Checkout
> 3. Seller Hub / Admin Control Panel
