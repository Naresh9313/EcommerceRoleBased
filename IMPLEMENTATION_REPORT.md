# Implementation Report — Role-Based E-Commerce Platform

## 1. Completed Features

1. **Database Schema Design (MongoDB + Mongoose)**
   - `User`: Stores name, unique email, bcrypt-hashed password (`select: false`), and `role` (`admin` | `salesperson` | `user`).
   - `Product`: Stores product details, stock, Cloudinary `image` URL & `imagePublicId`, and `seller` ObjectId reference.
   - `Cart` & `Wishlist`: Persistent per-user collections referencing `Product`.
   - `Order`: Stores line items (including `seller` reference per item), shipping address, Razorpay payment metadata, `totalAmount`, and `orderStatus`.

2. **Authentication & Backend-Enforced Role-Based Access Control (RBAC)**
   - JWT authentication via `protect` middleware (`Authorization: Bearer <token>`).
   - Role guard via `authorize(...roles)` returning HTTP `403` for unauthorized roles.
   - Public registration strictly blocks self-assignment of the `admin` role (`403`).
   - Product `PUT` / `DELETE` routes validate product ownership (`product.seller === req.user._id`) for `salesperson`, while granting full access to `admin`.

3. **Product CRUD & Cloudinary Image Upload**
   - Public `GET /api/products` supports keyword regex search, category filtering, min/max price range filtering, sorting, and pagination.
   - Protected `POST /api/products` and `PUT /api/products/:id` use `multer` (`memoryStorage`) + `cloudinary.uploader.upload_stream` so raw files are never written to server disk and only Cloudinary URLs are persisted.

4. **Wishlist & Shopping Cart**
   - Toggle wishlist items (`POST /api/wishlist/toggle`), move items from wishlist to cart, adjust cart quantities (`PUT /api/cart/:productId`), remove items, and display live navbar badge counts.

5. **Razorpay Test Checkout & Order Creation**
   - `POST /api/payment/create-order` computes the payable amount directly from the server-side cart in MongoDB (preventing client-side price tampering) and creates a Razorpay order.
   - `POST /api/payment/verify` validates the Razorpay HMAC-SHA256 signature (`razorpay_order_id|razorpay_payment_id`) using `crypto.timingSafeEqual`. Only after verified success is the `Order` saved, product stock decremented, and the cart cleared.

6. **Role Dashboards & Order History**
   - **User (`/orders`):** View personal order history and fulfillment status.
   - **Sales Person (`/seller/dashboard`):** Manage own products and view orders filtered down to items belonging to that seller (`GET /api/orders/seller-orders`).
   - **Admin (`/admin/dashboard`):** View sales stats summary (revenue, orders, products, users), update any order status, change user roles, and manage all products.

---

## 2. Challenges Faced & Solutions

1. **Preventing Client-Side Price & Payment Tampering**
   - *Challenge:* Trusting total amounts or "payment succeeded" callbacks directly from the frontend is insecure.
   - *Solution:* The backend computes order totals exclusively from MongoDB cart items (`price * quantity`), creates the Razorpay order server-side, and performs constant-time HMAC-SHA256 signature verification before persisting an `Order`.

2. **Multi-Seller Orders Visibility for Sales Persons**
   - *Challenge:* A single customer order can contain products from multiple sellers. A Sales Person should see orders containing their items without exposing other sellers' items.
   - *Solution:* Each `Order.items` subdocument stores a `seller` ObjectId. The `/api/orders/seller-orders` endpoint queries `{'items.seller': req.user._id}` and filters the returned `items` array and `sellerSubtotal` exclusively to the authenticated seller.

3. **Zero-Disk-Storage Cloudinary Uploads**
   - *Challenge:* Ephemeral cloud hosts like Render wipe local filesystem uploads on redeploy/restart.
   - *Solution:* Configured `multer.memoryStorage()` and streamed the in-memory `Buffer` directly to `cloudinary.uploader.upload_stream`, storing only `secure_url` and `public_id` in MongoDB.

---

## 3. Pending Features / Known Limitations

- **Live Deployment & Screenshots:** Repository includes `render.yaml` and `frontend/vercel.json`; live Render/Vercel URLs and live screenshots should be updated in `README.md` after connecting your GitHub repo and environment secrets.
- **Email Notifications & Password Reset:** Not included in the single-day scope; can be added later with Nodemailer/Resend.
- **Refund Automation:** Order cancellation updates order status in Admin Panel; automated Razorpay refund API calls are outside current scope.

---

## 4. Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Password@123` |
| **Sales Person** | `sales@example.com` | `Password@123` |
| **User** | `user@example.com` | `Password@123` |
