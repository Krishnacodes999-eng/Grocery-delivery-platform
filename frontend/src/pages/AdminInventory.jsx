import React, { useEffect, useState } from 'react';
import { Plus, AlertTriangle, TrendingDown, BarChart3, Package, ShoppingBag, DollarSign, Trash2, Edit2, X } from 'lucide-react';
import API from '../services/api';

const CATEGORIES = ['Produce', 'Dairy & Eggs', 'Bakery', 'Meat & Seafood', 'Pantry Staples', 'Frozen Foods'];
const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'pack'];

const emptyForm = {
  title: '', description: '', category: 'Produce', unit: 'kg',
  basePrice: '', discountPercentage: 0, image: '',
  batches: [{ batchNumber: 'B001', manufacturedDate: '', expiryDate: '', quantity: 50 }],
};

const AdminInventory = () => {
  const [stats, setStats] = useState(null);
  const [orderStats, setOrderStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [expiry, setExpiry] = useState([]);
  const [tab, setTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [p, s, os, e] = await Promise.all([
        API.get('/products?limit=50'),
        API.get('/products/admin-stats'),
        API.get('/orders/admin-stats'),
        API.get('/products/expiry-audit'),
      ]);
      setProducts(p.data.data);
      setStats(s.data.data);
      setOrderStats(os.data.data);
      setExpiry(e.data.data);
    } catch (err) { console.error(err); }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      if (editId) {
        await API.put(`/products/${editId}`, form);
      } else {
        await API.post('/products', form);
      }
      setShowForm(false);
      setForm(emptyForm);
      setEditId(null);
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    await API.delete(`/products/${id}`);
    fetchAll();
  };

  const handleDiscount = async (id, discount) => {
    await API.patch(`/products/${id}/discount`, { discount });
    fetchAll();
  };

  const handleEdit = (product) => {
    setForm({
      title: product.title, description: product.description,
      category: product.category, unit: product.unit,
      basePrice: product.basePrice, discountPercentage: product.discountPercentage || 0,
      image: product.image || '', batches: product.batches || emptyForm.batches,
    });
    setEditId(product._id);
    setShowForm(true);
  };

  const StatCard = ({ icon: Icon, label, value, color = 'brand' }) => (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 bg-${color}-50 rounded-xl flex items-center justify-center`}>
        <Icon className={`w-5 h-5 text-${color}-600`} />
      </div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm">FreshCart Inventory & Operations</p>
        </div>
        <button onClick={() => { setShowForm(true); setForm(emptyForm); setEditId(null); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-100 pb-2">
        {['overview', 'products', 'expiry', 'orders'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition capitalize ${tab === t ? 'bg-brand-600 text-white' : 'text-gray-500 hover:text-brand-600'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Package} label="Total Products" value={stats?.totalProducts || 0} />
          <StatCard icon={AlertTriangle} label="Low Stock" value={stats?.lowStock || 0} color="orange" />
          <StatCard icon={TrendingDown} label="Out of Stock" value={stats?.outOfStock || 0} color="red" />
          <StatCard icon={ShoppingBag} label="Total Orders" value={orderStats?.total || 0} />
          <StatCard icon={BarChart3} label="Pending Orders" value={orderStats?.pending || 0} color="yellow" />
          <StatCard icon={DollarSign} label="Total Revenue" value={`₹${(orderStats?.revenue || 0).toFixed(0)}`} />
          <StatCard icon={Package} label="Expiry Alerts" value={expiry.length} color="red" />
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="space-y-3">
          {products.map((p) => (
            <div key={p._id} className="card p-4 flex items-center gap-4">
              <div className="text-3xl">{p.image ? <img src={p.image} className="w-10 h-10 object-cover rounded" /> : '🛒'}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{p.title}</span>
                  <span className="badge bg-gray-100 text-gray-600">{p.category}</span>
                  {p.totalStock < 10 && <span className="badge bg-orange-50 text-orange-600">Low Stock</span>}
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  ₹{p.basePrice} / {p.unit} · Stock: {p.totalStock} · Discount: {p.discountPercentage}%
                </div>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={p.discountPercentage}
                  onChange={(e) => handleDiscount(p._id, Number(e.target.value))}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1"
                >
                  {[0, 5, 10, 20, 30, 50].map((d) => <option key={d} value={d}>{d}% off</option>)}
                </select>
                <button onClick={() => handleEdit(p)} className="p-2 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(p._id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Expiry Tab */}
      {tab === 'expiry' && (
        <div>
          <div className="flex items-center gap-2 mb-4 p-3 bg-red-50 rounded-xl border border-red-100">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <p className="text-sm text-red-700 font-medium">Products expiring within 30 days, sorted by Expiry Risk Factor (ERF)</p>
          </div>
          {expiry.length === 0 ? (
            <div className="text-center py-10 text-gray-400">No near-expiry items 🎉</div>
          ) : (
            <div className="space-y-3">
              {expiry.map((item, i) => (
                <div key={i} className={`card p-4 border-l-4 ${item.daysRemaining <= 7 ? 'border-l-red-500' : 'border-l-orange-400'}`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-semibold">{item.productName}</span>
                      <span className="badge bg-gray-100 text-gray-600 ml-2">{item.category}</span>
                      <p className="text-xs text-gray-500 mt-1">Batch: {item.batchNumber} · Qty: {item.quantity} units</p>
                      <p className="text-xs text-gray-500">
                        Expires: {new Date(item.expiryDate).toLocaleDateString()} ·
                        <span className={`font-semibold ml-1 ${item.daysRemaining <= 7 ? 'text-red-600' : 'text-orange-600'}`}>
                          {item.daysRemaining} days left
                        </span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400">ERF Score</p>
                      <p className={`text-xl font-bold ${item.expiryRiskFactor > 10 ? 'text-red-600' : 'text-orange-500'}`}>
                        {item.expiryRiskFactor}
                      </p>
                      <button
                        onClick={() => handleDiscount(item.productId, 50)}
                        className="text-xs bg-red-500 text-white px-2 py-1 rounded-lg mt-1 hover:bg-red-600 transition"
                      >
                        Apply 50% off
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && <AdminOrders />}

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-display font-bold">{editId ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <input className="input" placeholder="Product Name" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <textarea className="input resize-none" rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <select className="input" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}>
                  {UNITS.map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input className="input" type="number" placeholder="Base Price ₹" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: e.target.value })} />
                <input className="input" type="number" placeholder="Discount %" value={form.discountPercentage} onChange={(e) => setForm({ ...form, discountPercentage: e.target.value })} />
              </div>
              <input className="input" placeholder="Image URL (optional)" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              <div className="border border-gray-200 rounded-xl p-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Batch Details</p>
                {form.batches.map((batch, i) => (
                  <div key={i} className="grid grid-cols-2 gap-2 mb-2">
                    <input className="input text-sm" placeholder="Batch #" value={batch.batchNumber} onChange={(e) => {
                      const b = [...form.batches]; b[i].batchNumber = e.target.value; setForm({ ...form, batches: b });
                    }} />
                    <input className="input text-sm" type="number" placeholder="Qty" value={batch.quantity} onChange={(e) => {
                      const b = [...form.batches]; b[i].quantity = Number(e.target.value); setForm({ ...form, batches: b });
                    }} />
                    <div>
                      <label className="text-xs text-gray-500">Mfg Date</label>
                      <input className="input text-sm" type="date" value={batch.manufacturedDate} onChange={(e) => {
                        const b = [...form.batches]; b[i].manufacturedDate = e.target.value; setForm({ ...form, batches: b });
                      }} />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500">Expiry Date</label>
                      <input className="input text-sm" type="date" value={batch.expiryDate} onChange={(e) => {
                        const b = [...form.batches]; b[i].expiryDate = e.target.value; setForm({ ...form, batches: b });
                      }} />
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={handleSave} disabled={saving} className="btn-primary w-full py-3 disabled:opacity-60">
                {saving ? 'Saving...' : editId ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  useEffect(() => {
    API.get('/orders/all').then(({ data }) => setOrders(data.data)).catch(console.error);
  }, []);
  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div key={order._id} className="card p-4 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">#{order._id.slice(-8).toUpperCase()}</span>
              <span className="badge bg-gray-100 text-gray-600">{order.status}</span>
            </div>
            <p className="text-xs text-gray-500">Customer: {order.customer?.name} · ₹{order.totalPrice?.toFixed(2)}</p>
            <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default AdminInventory;
