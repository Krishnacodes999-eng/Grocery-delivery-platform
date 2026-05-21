import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { ArrowLeft, MapPin, Package } from 'lucide-react';
import StatusTimeline from '../components/StatusTimeline';
import API from '../services/api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const OrderTracking = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState('Pending');
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await API.get(`/orders/${orderId}`);
        setOrder(data.data);
        setStatus(data.data.status);
        setLogs(data.data.statusHistory?.map((h) => ({
          status: h.status,
          time: new Date(h.updatedAt).toLocaleTimeString(),
        })) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, { transports: ['websocket'] });
    socketRef.current.on('connect', () => {
      socketRef.current.emit('joinOrderRoom', orderId);
    });
    socketRef.current.on('orderStatusChanged', (data) => {
      setStatus(data.status);
      setLogs((prev) => [...prev, {
        status: data.status,
        time: new Date(data.updatedAt).toLocaleTimeString(),
      }]);
    });
    return () => { socketRef.current?.disconnect(); };
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64 mt-20">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 px-4">
        <p className="text-gray-500">Order not found.</p>
        <Link to="/my-orders" className="text-brand-600 hover:underline text-sm mt-2 inline-block">← My Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to="/my-orders" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-brand-600 mb-6 transition">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="card p-6 mb-4">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-display font-bold">Live Order Tracker</h1>
            <p className="text-sm text-gray-400 mt-1">Order #{order._id.slice(-8).toUpperCase()}</p>
          </div>
          <span className={`badge text-sm px-3 py-1 ${
            status === 'Delivered' ? 'bg-green-50 text-green-700' :
            status === 'Out for Delivery' ? 'bg-blue-50 text-blue-700' :
            'bg-yellow-50 text-yellow-700'
          }`}>
            {status}
          </span>
        </div>

        <StatusTimeline status={status} />
      </div>

      {/* Order Details */}
      <div className="card p-5 mb-4">
        <h2 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Package className="w-4 h-4 text-brand-600" /> Items Ordered
        </h2>
        <div className="space-y-2">
          {order.items?.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.title} × {item.quantity}</span>
              <span className="font-medium text-gray-800">₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex justify-between font-bold pt-2 border-t border-gray-100">
            <span>Total</span>
            <span className="text-brand-600">₹{order.totalPrice?.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="card p-5 mb-4">
        <h2 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <MapPin className="w-4 h-4 text-brand-600" /> Delivery Address
        </h2>
        <p className="text-sm text-gray-600">{order.deliveryAddress}</p>
      </div>

      {/* Live Logs */}
      <div className="card p-5">
        <h2 className="font-semibold text-gray-800 mb-3">Real-Time Delivery Log</h2>
        {logs.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Waiting for updates...</p>
        ) : (
          <ul className="space-y-2">
            {logs.map((log, i) => (
              <li key={i} className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-brand-500 inline-block shrink-0" />
                <span className="text-gray-700 font-medium">{log.status}</span>
                <span className="text-gray-400 text-xs ml-auto">{log.time}</span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping inline-block" />
          Live updates via WebSocket
        </p>
      </div>
    </div>
  );
};

export default OrderTracking;
