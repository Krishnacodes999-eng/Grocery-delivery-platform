import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import API from '../services/api';

const STATUS_STYLE = {
  Pending: 'bg-gray-100 text-gray-600',
  Packed: 'bg-yellow-50 text-yellow-700',
  Shipped: 'bg-blue-50 text-blue-700',
  'Out for Delivery': 'bg-purple-50 text-purple-700',
  Delivered: 'bg-green-50 text-green-700',
};

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders/my-orders')
      .then(({ data }) => setOrders(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-600" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold mb-6">My Orders</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-xl font-display text-gray-700 mb-2">No orders yet</h2>
          <p className="text-gray-500 mb-4">Start shopping to see your orders here.</p>
          <Link to="/" className="btn-primary inline-flex items-center gap-2"><Package className="w-4 h-4" />Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Link key={order._id} to={`/order/${order._id}`} className="card p-5 flex items-center gap-4 hover:border-brand-300 transition-all group">
              <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                <Package className="w-5 h-5 text-brand-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900">#{order._id.slice(-8).toUpperCase()}</span>
                  <span className={`badge ${STATUS_STYLE[order.status] || 'bg-gray-100 text-gray-600'}`}>{order.status}</span>
                </div>
                <p className="text-xs text-gray-500">{order.items?.length} item(s) · ₹{order.totalPrice?.toFixed(2)}</p>
                <p className="text-xs text-gray-400 mt-0.5">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
              </div>
              <div className="flex items-center gap-2">
                {order.status !== 'Delivered' && (
                  <span className="text-xs text-brand-600 font-medium">Track Live</span>
                )}
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 transition" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
