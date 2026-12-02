const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const cloudinary = require('../src/config/cloudinary');
const Razorpay = require('razorpay');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_12345';
process.env.CLOUDINARY_CLOUD_NAME = 'test_cloud';
process.env.CLOUDINARY_API_KEY = 'test_key';
process.env.CLOUDINARY_API_SECRET = 'test_secret';
process.env.RAZORPAY_KEY_ID = 'rzp_test_key_123';
process.env.RAZORPAY_KEY_SECRET = 'rzp_test_secret_abc';

const app = require('../src/app');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Cart = require('../src/models/Cart');
const Wishlist = require('../src/models/Wishlist');
const Order = require('../src/models/Order');

describe('Role-Based E-Commerce API Integration Tests', () => {
  let mongoServer;
  const originalUploadStream = cloudinary.uploader.upload_stream;
  const originalAddResources = Razorpay.prototype.addResources;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    cloudinary.uploader.upload_stream = (options, cb) => {
      const chunks = [];
      return {
        write: (chunk) => chunks.push(chunk),
        end: () => {
          cb(null, {
            secure_url: 'https://res.cloudinary.com/demo/image/upload/test-product.jpg',
            public_id: 'role-ecommerce/products/test-product',
          });
        },
      };
    };

    Razorpay.prototype.addResources = function () {
      originalAddResources.call(this);
      this.orders = {
        create: async (opts) => ({
          id: 'order_test_razorpay_123',
          amount: opts.amount,
          currency: opts.currency,
          receipt: opts.receipt,
          status: 'created',
        }),
      };
    };
  });

  after(async () => {
    cloudinary.uploader.upload_stream = originalUploadStream;
    Razorpay.prototype.addResources = originalAddResources;
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Cart.deleteMany(),
      Wishlist.deleteMany(),
      Order.deleteMany(),
    ]);
  });

  async function createActors() {
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@test.com',
      password: 'Password@123',
      role: 'admin',
    });

    const sales1Res = await request(app).post('/api/auth/register').send({
      name: 'Sales One',
      email: 'sales1@test.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    const sales2Res = await request(app).post('/api/auth/register').send({
      name: 'Sales Two',
      email: 'sales2@test.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    const userRes = await request(app).post('/api/auth/register').send({
      name: 'Buyer One',
      email: 'user@test.com',
      password: 'Password@123',
      role: 'user',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'Password@123',
    });

    return {
      adminToken: adminLogin.body.token,
      adminId: admin._id.toString(),
      sales1Token: sales1Res.body.token,
      sales1Id: sales1Res.body.user._id,
      sales2Token: sales2Res.body.token,
      sales2Id: sales2Res.body.user._id,
      userToken: userRes.body.token,
      userId: userRes.body.user._id,
    };
  }

  it('prevents public self-registration as admin and enforces bcrypt password hashing', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Hacker',
      email: 'hacker@test.com',
      password: 'Password@123',
      role: 'admin',
    });
    assert.equal(res.status, 403);

    await request(app).post('/api/auth/register').send({
      name: 'Normal User',
      email: 'normal@test.com',
      password: 'Password@123',
    });

    const savedUser = await User.findOne({ email: 'normal@test.com' }).select('+password');
    assert.notEqual(savedUser.password, 'Password@123');
    assert.equal(savedUser.role, 'user');
  });

  it('enforces RBAC and ownership on product CRUD + Cloudinary upload', async () => {
    const { adminToken, sales1Token, sales2Token, userToken } = await createActors();

    // User cannot create product
    const userCreate = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .field('name', 'Test Watch')
      .field('description', 'Nice watch')
      .field('price', '1000')
      .field('category', 'Accessories')
      .attach('image', Buffer.from('fake-img'), {
        filename: 'watch.png',
        contentType: 'image/png',
      });
    assert.equal(userCreate.status, 403);

    // Salesperson 1 can create product with Cloudinary upload
    const salesCreate = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sales1Token}`)
      .field('name', 'Gaming Mouse')
      .field('description', 'RGB wireless mouse')
      .field('price', '1999')
      .field('category', 'Electronics')
      .field('stock', '15')
      .attach('image', Buffer.from('fake-img'), {
        filename: 'mouse.png',
        contentType: 'image/png',
      });
    assert.equal(salesCreate.status, 201);
    assert.equal(
      salesCreate.body.product.image,
      'https://res.cloudinary.com/demo/image/upload/test-product.jpg'
    );
    const productId = salesCreate.body.product._id;

    // Salesperson 2 CANNOT edit or delete Salesperson 1's product
    const sales2Update = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${sales2Token}`)
      .send({ price: 999 });
    assert.equal(sales2Update.status, 403);

    const sales2Delete = await request(app)
      .delete(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${sales2Token}`);
    assert.equal(sales2Delete.status, 403);

    // Admin CAN update any product
    const adminUpdate = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 1499 });
    assert.equal(adminUpdate.status, 200);
    assert.equal(adminUpdate.body.product.price, 1499);
  });

  it('supports search, category, and price range filtering', async () => {
    const { sales1Token } = await createActors();

    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sales1Token}`)
      .field('name', 'Budget Earbuds')
      .field('description', 'Compact wireless')
      .field('price', '800')
      .field('category', 'Electronics')
      .attach('image', Buffer.from('img1'), { filename: 'a.png', contentType: 'image/png' });

    await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sales1Token}`)
      .field('name', 'Leather Wallet')
      .field('description', 'Slim leather')
      .field('price', '1200')
      .field('category', 'Accessories')
      .attach('image', Buffer.from('img2'), { filename: 'b.png', contentType: 'image/png' });

    const filtered = await request(app).get(
      '/api/products?category=Electronics&minPrice=500&maxPrice=1000&keyword=Earbuds'
    );
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.products.length, 1);
    assert.equal(filtered.body.products[0].name, 'Budget Earbuds');
  });

  it('completes wishlist, cart, Razorpay signature verification, order creation, and role dashboards', async () => {
    const { adminToken, sales1Token, sales2Token, userToken, userId } = await createActors();

    const p1 = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sales1Token}`)
      .field('name', 'Pro Tripod')
      .field('description', 'Aluminum tripod')
      .field('price', '2000')
      .field('category', 'Electronics')
      .field('stock', '10')
      .attach('image', Buffer.from('img1'), { filename: 'p1.png', contentType: 'image/png' });

    const p2 = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sales2Token}`)
      .field('name', 'Running Cap')
      .field('description', 'Breathable cap')
      .field('price', '500')
      .field('category', 'Fashion')
      .field('stock', '10')
      .attach('image', Buffer.from('img2'), { filename: 'p2.png', contentType: 'image/png' });

    const prod1Id = p1.body.product._id;
    const prod2Id = p2.body.product._id;

    // Wishlist toggle
    const wish1 = await request(app)
      .post('/api/wishlist/toggle')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: prod1Id });
    assert.equal(wish1.status, 200);
    assert.equal(wish1.body.added, true);

    // Cart add & update
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: prod1Id, quantity: 2 });

    const cartRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: prod2Id, quantity: 1 });
    assert.equal(cartRes.body.cart.totalItems, 3);
    assert.equal(cartRes.body.cart.subtotal, 4500);

    // Razorpay create order
    const rzpOrderRes = await request(app)
      .post('/api/payment/create-order')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(rzpOrderRes.status, 200);
    assert.equal(rzpOrderRes.body.order.amount, 450000);

    const shippingAddress = {
      fullName: 'Buyer One',
      address: '123 Main St',
      city: 'Ahmedabad',
      state: 'Gujarat',
      postalCode: '380001',
      phone: '9876543210',
    };

    // Fake signature MUST fail
    const badVerify = await request(app)
      .post('/api/payment/verify')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        razorpay_order_id: 'order_test_razorpay_123',
        razorpay_payment_id: 'pay_test_999',
        razorpay_signature: 'fake_signature',
        shippingAddress,
      });
    assert.equal(badVerify.status, 400);

    // Valid HMAC signature MUST succeed, create order, and clear cart
    const validSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update('order_test_razorpay_123|pay_test_999')
      .digest('hex');

    const goodVerify = await request(app)
      .post('/api/payment/verify')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        razorpay_order_id: 'order_test_razorpay_123',
        razorpay_payment_id: 'pay_test_999',
        razorpay_signature: validSignature,
        shippingAddress,
      });
    assert.equal(goodVerify.status, 201);
    assert.equal(goodVerify.body.order.totalAmount, 4500);

    const emptyCart = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(emptyCart.body.cart.totalItems, 0);

    // Salesperson 1 sees ONLY their product inside seller-orders
    const seller1Orders = await request(app)
      .get('/api/orders/seller-orders')
      .set('Authorization', `Bearer ${sales1Token}`);
    assert.equal(seller1Orders.status, 200);
    assert.equal(seller1Orders.body.orders.length, 1);
    assert.equal(seller1Orders.body.orders[0].items.length, 1);
    assert.equal(seller1Orders.body.orders[0].items[0].name, 'Pro Tripod');
    assert.equal(seller1Orders.body.orders[0].sellerSubtotal, 4000);

    // User cannot access admin stats or update order status
    const userStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${userToken}`);
    assert.equal(userStats.status, 403);

    // Admin can view stats, update order status, and change user role
    const adminStats = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminStats.status, 200);
    assert.equal(adminStats.body.stats.totalSales, 4500);
    assert.equal(adminStats.body.stats.totalOrders, 1);

    const orderId = goodVerify.body.order._id;
    const statusRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ orderStatus: 'Shipped' });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.order.orderStatus, 'Shipped');

    const roleUpdate = await request(app)
      .patch(`/api/admin/users/${userId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'salesperson' });
    assert.equal(roleUpdate.status, 200);
    assert.equal(roleUpdate.body.user.role, 'salesperson');
  });
});
