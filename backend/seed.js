require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const connectDB = require('./config/db');

const seed = async () => {
  await connectDB();

  console.log('🌱 Seeding database...');
  await User.deleteMany();
  await Product.deleteMany();

  // Create users
  const admin = await User.create({ name: 'Admin User', email: 'admin@freshcart.com', password: 'admin123', role: 'admin' });
  const partner = await User.create({ name: 'Ravi Kumar', email: 'partner@freshcart.com', password: 'partner123', role: 'partner' });
  const customer = await User.create({ name: 'Priya Sharma', email: 'customer@freshcart.com', password: 'customer123', role: 'customer' });

  console.log('✅ Users created');

  const today = new Date();
  const addDays = (d) => { const dt = new Date(); dt.setDate(today.getDate() + d); return dt; };

  // Products
  const products = [
    {
      title: 'Fresh Broccoli', description: 'Crisp organic broccoli florets.', category: 'Produce', unit: 'kg', basePrice: 60,
      batches: [{ batchNumber: 'PRD001', manufacturedDate: addDays(-2), expiryDate: addDays(5), quantity: 50 }],
    },
    {
      title: 'Farm Eggs (12 pack)', description: 'Free-range farm fresh eggs.', category: 'Dairy & Eggs', unit: 'pack', basePrice: 120,
      batches: [{ batchNumber: 'EGG001', manufacturedDate: addDays(-1), expiryDate: addDays(14), quantity: 80 }],
    },
    {
      title: 'Whole Wheat Bread', description: 'Freshly baked whole wheat loaf.', category: 'Bakery', unit: 'pcs', basePrice: 45,
      batches: [{ batchNumber: 'BKR001', manufacturedDate: addDays(-1), expiryDate: addDays(4), quantity: 30 }],
    },
    {
      title: 'Chicken Breast', description: 'Tender boneless chicken breast fillets.', category: 'Meat & Seafood', unit: 'kg', basePrice: 320,
      batches: [{ batchNumber: 'MCT001', manufacturedDate: addDays(-1), expiryDate: addDays(3), quantity: 20 }],
    },
    {
      title: 'Basmati Rice 1kg', description: 'Premium aged basmati rice.', category: 'Pantry Staples', unit: 'kg', basePrice: 95,
      batches: [{ batchNumber: 'RCE001', manufacturedDate: addDays(-30), expiryDate: addDays(335), quantity: 200 }],
    },
    {
      title: 'Frozen Peas', description: 'Sweet garden peas, flash frozen.', category: 'Frozen Foods', unit: 'pack', basePrice: 80,
      batches: [{ batchNumber: 'FRZ001', manufacturedDate: addDays(-10), expiryDate: addDays(180), quantity: 60 }],
    },
    {
      title: 'Full Cream Milk 1L', description: 'Pasteurized full cream cow milk.', category: 'Dairy & Eggs', unit: 'L', basePrice: 75,
      discountPercentage: 10,
      batches: [{ batchNumber: 'MLK001', manufacturedDate: addDays(-1), expiryDate: addDays(7), quantity: 100 }],
    },
    {
      title: 'Alphonso Mangoes', description: 'Sweet Ratnagiri alphonso mangoes.', category: 'Produce', unit: 'kg', basePrice: 250,
      batches: [{ batchNumber: 'MNG001', manufacturedDate: addDays(-2), expiryDate: addDays(6), quantity: 15 }],
    },
    {
      title: 'Toor Dal 500g', description: 'Split yellow pigeon peas.', category: 'Pantry Staples', unit: 'pack', basePrice: 65,
      batches: [{ batchNumber: 'DAL001', manufacturedDate: addDays(-60), expiryDate: addDays(305), quantity: 150 }],
    },
    {
      title: 'Paneer 200g', description: 'Fresh cottage cheese block.', category: 'Dairy & Eggs', unit: 'pcs', basePrice: 85,
      discountPercentage: 5,
      batches: [{ batchNumber: 'PNR001', manufacturedDate: addDays(-1), expiryDate: addDays(5), quantity: 40 }],
    },
    {
      title: 'Salmon Fillet', description: 'Fresh Atlantic salmon fillet.', category: 'Meat & Seafood', unit: 'kg', basePrice: 680,
      batches: [{ batchNumber: 'SAL001', manufacturedDate: addDays(0), expiryDate: addDays(2), quantity: 8 }],
    },
    {
      title: 'Croissants (4 pack)', description: 'Buttery flaky croissants.', category: 'Bakery', unit: 'pack', basePrice: 160,
      batches: [{ batchNumber: 'CRS001', manufacturedDate: addDays(0), expiryDate: addDays(2), quantity: 20 }],
    },
  ];

  for (const p of products) {
    await Product.create(p);
  }

  console.log('✅ Products created');
  console.log('\n📋 Demo Login Credentials:');
  console.log('   Admin:    admin@freshcart.com     / admin123');
  console.log('   Partner:  partner@freshcart.com   / partner123');
  console.log('   Customer: customer@freshcart.com  / customer123');
  console.log('\n✅ Seed complete!');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
