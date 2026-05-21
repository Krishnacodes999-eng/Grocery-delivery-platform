import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { removeFromCart, updateQuantity, clearCart, selectCartTotal } from '../store/cartSlice';
import API from '../services/api';

const Cart = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((s) => s.cart);
  const total = useSelector(selectCartTotal);
  const { user } = useSelector((s) => s.auth);
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!address.trim()) { setError('Please enter a delivery address.'); return; }
    try {
      setPlacing(true);
      setError('');
      const orderItems = items.map((i) => ({ product: i._id, quantity: i.quantity }));
      const { data } = await API.post('/orders', { items: orderItems, deliveryAddress: address });
      dispatch(clearCart());
      navigate(`/order/${data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-7xl mb-4">🛒</div>
        <h2 className="text-2xl font-display font-bold mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some fresh groceries to get started!</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" /> Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-display font-bold mb-6">Your Cart <span className="text-brand-600">({items.length} items)</span></h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Cart Items */}
        <div className="md:col-span-2 space-y-3">
          {items.map((item) => {
            const price = item.basePrice * (1 - (item.discountPercentage || 0) / 100);
            return (
              <div key={item._id} className="card p-4 flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center text-3xl shrink-0">
                  {item.image ? <img src={item.image} className="w-full h-full object-cover rounded-xl" /> : '🛒'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 truncate">{item.title}</h3>
                  <p className="text-brand-600 font-bold text-sm">₹{price.toFixed(2)} / {item.unit}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => dispatch(updateQuantity({ id: item._id, quantity: item.quantity - 1 }))} className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:border-brand-500 transition">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button onClick={() => dispatch(updateQuantity({ id: item._id, quantity: item.quantity + 1 }))} className="w-7 h-7 rounded-lg border border-gray-200 flex items-center justify-center hover:border-brand-500 transition">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-right w-20">
                  <p className="font-bold text-sm">₹{(price * item.quantity).toFixed(2)}</p>
                </div>
                <button onClick={() => dispatch(removeFromCart(item._id))} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 transition">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span className="text-brand-600 font-medium">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-lg pt-3 border-t border-gray-100">
                <span>Total</span>
                <span className="text-brand-600">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-sm text-gray-700 mb-2">Delivery Address</h2>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter full delivery address..."
              rows={3}
              className="input resize-none text-sm"
            />
            {error && <p className="text-red-500 text-xs mt-1.5">{error}</p>}
            <button
              onClick={handleCheckout}
              disabled={placing}
              className="btn-primary w-full mt-3 py-3 disabled:opacity-60"
            >
              {placing ? 'Placing Order...' : '✅ Place Order'}
            </button>
            <p className="text-xs text-gray-400 text-center mt-2">Mock payment — order placed instantly</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
