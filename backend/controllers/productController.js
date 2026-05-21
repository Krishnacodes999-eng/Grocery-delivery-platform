const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const query = {};
    if (search) query.title = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.basePrice = {};
      if (minPrice) query.basePrice.$gte = Number(minPrice);
      if (maxPrice) query.basePrice.$lte = Number(maxPrice);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Product.countDocuments(query),
    ]);
    res.json({ success: true, data: products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ success: true, message: 'Product deleted.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExpiryAudit = async (req, res) => {
  try {
    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    const products = await Product.find({ 'batches.expiryDate': { $lte: thirtyDaysFromNow } }).lean();
    const results = [];
    products.forEach((product) => {
      product.batches.forEach((batch) => {
        const expiry = new Date(batch.expiryDate);
        if (expiry <= thirtyDaysFromNow && batch.quantity > 0) {
          const diff = expiry.getTime() - today.getTime();
          const daysRemaining = Math.max(1, Math.ceil(diff / (1000 * 60 * 60 * 24)));
          const erf = parseFloat((batch.quantity / daysRemaining).toFixed(2));
          results.push({
            productId: product._id,
            productName: product.title,
            category: product.category,
            batchNumber: batch.batchNumber,
            quantity: batch.quantity,
            expiryDate: batch.expiryDate,
            daysRemaining,
            expiryRiskFactor: erf,
          });
        }
      });
    });
    results.sort((a, b) => b.expiryRiskFactor - a.expiryRiskFactor);
    res.json({ success: true, count: results.length, data: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.applyDiscount = async (req, res) => {
  try {
    const { discount } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { discountPercentage: discount },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    res.json({ success: true, data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminStats = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const lowStock = await Product.countDocuments({ totalStock: { $lt: 10, $gt: 0 } });
    const outOfStock = await Product.countDocuments({ totalStock: 0 });
    res.json({ success: true, data: { totalProducts, lowStock, outOfStock } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
