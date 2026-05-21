const Order = require('../models/Order');
const Product = require('../models/Product');

exports.placeOrder = async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in order.' });
    }
    let totalPrice = 0;
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product ${item.product} not found.` });
      if (product.totalStock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}.` });
      }
      const discounted = product.basePrice * (1 - product.discountPercentage / 100);
      totalPrice += discounted * item.quantity;
      orderItems.push({ product: product._id, title: product.title, quantity: item.quantity, price: discounted });
      // Reduce stock from batches
      let remaining = item.quantity;
      for (const batch of product.batches) {
        if (remaining <= 0) break;
        const deduct = Math.min(batch.quantity, remaining);
        batch.quantity -= deduct;
        remaining -= deduct;
      }
      await product.save();
    }
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      deliveryAddress,
      totalPrice: parseFloat(totalPrice.toFixed(2)),
      statusHistory: [{ status: 'Pending' }],
    });
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('customer', 'name email').populate('assignedPartner', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    const isOwner = order.customer._id.toString() === req.user._id.toString();
    const isPartner = order.assignedPartner && order.assignedPartner._id.toString() === req.user._id.toString();
    if (!isOwner && !isPartner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('customer', 'name email').populate('assignedPartner', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPartnerOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [
        { assignedPartner: req.user._id },
        { status: 'Packed', assignedPartner: null },
      ],
    }).populate('customer', 'name').sort({ createdAt: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Pending', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    order.status = status;
    if (status !== 'Pending' && status !== 'Packed' && !order.assignedPartner) {
      order.assignedPartner = req.user._id;
    }
    order.statusHistory.push({ status });
    await order.save();
    // Emit socket event - will be handled in server.js
    req.app.get('io').to(order._id.toString()).emit('orderStatusChanged', {
      orderId: order._id,
      status,
      updatedAt: new Date(),
    });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAdminOrderStats = async (req, res) => {
  try {
    const total = await Order.countDocuments();
    const pending = await Order.countDocuments({ status: 'Pending' });
    const delivered = await Order.countDocuments({ status: 'Delivered' });
    const revenueResult = await Order.aggregate([
      { $match: { paymentStatus: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const revenue = revenueResult[0]?.total || 0;
    res.json({ success: true, data: { total, pending, delivered, revenue } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
