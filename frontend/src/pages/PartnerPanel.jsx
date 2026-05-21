import React, { useEffect, useState } from 'react';
import { Truck, CheckCircle, Package } from 'lucide-react';
import StatusTimeline from '../components/StatusTimeline';
import API from '../services/api';

const NEXT_STATUS = {
  Pending: 'Packed',
  Packed: 'Shipped',
  Shipped: 'Out for Delivery',
  'Out for Delivery': 'Delivered',
};

const PartnerPanel = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const fetchOrders = () => {
    API.get('/orders/partner-orders')
      .then(({ data }) => setOrders(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, []);

  const updateStatus = async (orderId, status) => {
    try {
      setUpdating(orderId);
      await API.patch(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o));
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <div className="flex justify-center mt-20"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-600" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center">
          <Truck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold">Delivery Dashboard</h1>
          <p className="text-sm text-gray-500">{orders.length} active deliveries</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <CheckCircle className="w-12 h-12 text-brand-500 mx-auto mb-3" />
          <h2 className="text-xl font-display text-gray-700">All caught up!</h2>
          <p className="text-gray-500 mt-1">No active deliveries assigned.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="card p-5">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-brand-600" />
                    <span className="font-semibold text-gray-900">#{order._id.slice(-8).toUpperCase()}</span>
                    <span className="badge bg-brand-50 text-brand-700">{order.status}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Customer: {order.customer?.name}</p>
                  <p className="text-sm text-gray-500">📍 {order.deliveryAddress}</p>
                </div>
                <span className="font-bold text-brand-600">₹{order.totalPrice?.toFixed(2)}</span>
              </div>

              <StatusTimeline status={order.status} />

              {order.status !== 'Delivered' && NEXT_STATUS[order.status] && (
                <button
                  onClick={() => updateStatus(order._id, NEXT_STATUS[order.status])}
                  disabled={updating === order._id}
                  className="btn-primary w-full mt-4 disabled:opacity-60"
                >
                  {updating === order._id ? 'Updating...' : `Mark as ${NEXT_STATUS[order.status]}`}
                </button>
              )}

              {order.status === 'Delivered' && (
                <div className="flex items-center justify-center gap-2 mt-4 py-2 bg-green-50 rounded-xl text-green-700 font-medium text-sm">
                  <CheckCircle className="w-4 h-4" /> Delivered Successfully
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PartnerPanel;
