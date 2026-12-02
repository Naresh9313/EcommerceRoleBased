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
      name: 'Naresh Prajapati',
      email: 'admin@example.com',
      password: 'Password@123',
      role: 'admin',
    });

    const sales1 = await User.create({
      name: 'Aarav Electronics Hub',
      email: 'sales@example.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    const sales2 = await User.create({
      name: 'Priya Lifestyle Co.',
      email: 'sales2@example.com',
      password: 'Password@123',
      role: 'salesperson',
    });

    await User.create({
      name: 'Rohan Mehta',
      email: 'user@example.com',
      password: 'Password@123',
      role: 'user',
    });

    const sampleProducts = [
      {
        name: 'Sony WH-Pro Studio Noise-Cancelling Headphones',
        brand: 'AudioNova',
        description:
          'Studio-grade wireless over-ear headphones with hybrid active noise cancellation, 35-hour battery life, multipoint Bluetooth 5.3, and USB-C fast charging.',
        price: 4999,
        originalPrice: 7999,
        rating: 4.7,
        numReviews: 342,
        category: 'Electronics',
        stock: 25,
        image:
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'KeyPro 75% Wireless Mechanical Keyboard',
        brand: 'KeyPro',
        description:
          'Compact 75% tri-mode wireless mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and customizable RGB backlighting.',
        price: 3499,
        originalPrice: 4999,
        rating: 4.6,
        numReviews: 189,
        category: 'Electronics',
        stock: 18,
        image:
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'ChronoLux Classic Leather Analog Watch',
        brand: 'ChronoLux',
        description:
          'Water-resistant 316L stainless steel dial paired with genuine Italian full-grain leather strap and scratch-resistant sapphire crystal.',
        price: 2799,
        originalPrice: 4499,
        rating: 4.5,
        numReviews: 214,
        category: 'Accessories',
        stock: 30,
        image:
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'AeroStride Pro Urban Running Sneakers',
        brand: 'AeroStride',
        description:
          'Lightweight breathable engineered knit running shoes with responsive nitrogen-infused foam midsole for daily workouts and street wear.',
        price: 3199,
        originalPrice: 4999,
        rating: 4.4,
        numReviews: 410,
        category: 'Fashion',
        stock: 40,
        image:
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'Artisan Ceramic Pour-Over Coffee Maker Set',
        brand: 'HomeCraft',
        description:
          'Handcrafted matte ceramic pour-over dripper with borosilicate heat-resistant glass carafe for rich, café-quality morning brews.',
        price: 1599,
        originalPrice: 2299,
        rating: 4.8,
        numReviews: 127,
        category: 'Home & Living',
        stock: 22,
        image:
          'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80',
        seller: admin._id,
      },
      {
        name: 'Nomad Water-Repellent 16" Laptop Backpack',
        brand: 'NomadGear',
        description:
          'Durable waxed canvas travel backpack featuring a suspended 16-inch laptop compartment, luggage pass-through, and hidden anti-theft pocket.',
        price: 2199,
        originalPrice: 3499,
        rating: 4.6,
        numReviews: 276,
        category: 'Accessories',
        stock: 15,
        image:
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'PulseFit AMOLED Smart Fitness Watch',
        brand: 'PulseFit',
        description:
          '1.43-inch AMOLED always-on display smartwatch with GPS tracking, SpO2 monitoring, Bluetooth calling, and 10-day battery backup.',
        price: 3999,
        originalPrice: 6499,
        rating: 4.5,
        numReviews: 518,
        category: 'Electronics',
        stock: 34,
        image:
          'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80',
        seller: sales1._id,
      },
      {
        name: 'Nordic Minimalist Polarized Sunglasses',
        brand: 'SunCraft',
        description:
          'UV400 polarized lenses housed in ultra-lightweight matte acetate frames with spring hinges and protective hard case.',
        price: 1299,
        originalPrice: 1999,
        rating: 4.3,
        numReviews: 94,
        category: 'Fashion',
        stock: 28,
        image:
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'Botanica Vitamin C Glow Serum (30ml)',
        brand: 'Botanica Pure',
        description:
          'Dermatologist-tested 15% Vitamin C + Hyaluronic Acid brightening serum for radiant, hydrated skin without parabens or sulfates.',
        price: 899,
        originalPrice: 1499,
        rating: 4.7,
        numReviews: 163,
        category: 'Beauty',
        stock: 50,
        image:
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
        seller: sales2._id,
      },
      {
        name: 'ProGrip Non-Slip Cork & Rubber Yoga Mat',
        brand: 'ZenFlex',
        description:
          '6mm high-density eco-friendly natural rubber and cork yoga mat with alignment markings and carry strap for home or studio practice.',
        price: 1799,
        originalPrice: 2599,
        rating: 4.6,
        numReviews: 88,
        category: 'Sports',
        stock: 20,
        image:
          'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80',
        seller: admin._id,
      },
    ];

    await Product.insertMany(sampleProducts);

    console.log('NareshPrajapati seed data inserted successfully!');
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
