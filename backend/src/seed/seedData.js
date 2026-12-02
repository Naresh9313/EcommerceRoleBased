require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const Order = require('../models/Order');

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Order.deleteMany(),
      Cart.deleteMany(),
      Wishlist.deleteMany(),
      Product.deleteMany(),
      User.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Password@123',
      role: 'admin',
    });

    const sales1 = await User.create({
      name: 'Alex Sales',
      email: 'sales@example.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    const sales2 = await User.create({
      name: 'Priya Seller',
      email: 'sales2@example.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    const regularUser = await User.create({
      name: 'John Buyer',
      email: 'user@example.com',
      password: 'Password@123',
      role: 'user',
    });

    const sampleProducts = [
      {
        name: 'Wireless Noise-Cancelling Headphones',
        description:
          'Studio-grade wireless over-ear headphones with active noise cancellation, 30-hour battery life, and USB-C fast charging.',
        price: 4999,
        category: 'Electronics',
        stock: 25,
        image:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'Minimalist Mechanical Keyboard',
        description:
          'Compact 75% wireless mechanical keyboard with hot-swappable tactile switches and customizable RGB backlighting.',
        price: 3499,
        category: 'Electronics',
        stock: 18,
        image:
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'Classic Leather Analog Watch',
        description:
          'Water-resistant stainless steel dial paired with genuine Italian brown leather strap for everyday elegance.',
        price: 2799,
        category: 'Accessories',
        stock: 30,
        image:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'Urban Running Sneakers',
        description:
          'Lightweight breathable knit running shoes with responsive foam midsole for daily workouts and street wear.',
        price: 3199,
        category: 'Fashion',
        stock: 40,
        image:
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'Ceramic Pour-Over Coffee Maker',
        description:
          'Handcrafted matte ceramic pour-over dripper with heat-resistant glass carafe for rich, clean morning brews.',
        price: 1599,
        category: 'Home & Living',
        stock: 22,
        image:
          'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
        seller: admin._id,
      },
      {
        name: 'Canvas Everyday Backpack',
        description:
          'Durable water-repellent waxed canvas backpack featuring a padded 16-inch laptop sleeve and anti-theft pocket.',
        price: 2199,
        category: 'Accessories',
        stock: 15,
        image:
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
    ];

    await Product.insertMany(sampleProducts);

    console.log('Seed data inserted successfully!');
    console.log('Test Credentials:');
    console.log('  Admin:        admin@example.com  / Password@123');
    console.log('  Sales Person: sales@example.com  / Password@123');
    console.log('  Sales Person: sales2@example.com / Password@123');
    console.log('  User:         user@example.com   / Password@123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();
