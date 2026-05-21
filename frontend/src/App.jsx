import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Cart from './pages/Cart';
import OrderTracking from './pages/OrderTracking';
import MyOrders from './pages/MyOrders';
import PartnerPanel from './pages/PartnerPanel';
import AdminInventory from './pages/AdminInventory';
import { fetchMe } from './store/authSlice';

const App = () => {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, []);

  return (
    <BrowserRouter>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={
            <ProtectedRoute allowedRoles={['customer']}><Cart /></ProtectedRoute>
          } />
          <Route path="/my-orders" element={
            <ProtectedRoute allowedRoles={['customer']}><MyOrders /></ProtectedRoute>
          } />
          <Route path="/order/:orderId" element={
            <ProtectedRoute allowedRoles={['customer', 'admin']}><OrderTracking /></ProtectedRoute>
          } />
          <Route path="/partner" element={
            <ProtectedRoute allowedRoles={['partner']}><PartnerPanel /></ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['admin']}><AdminInventory /></ProtectedRoute>
          } />
          <Route path="*" element={
            <div className="text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h2 className="text-2xl font-display font-bold mb-2">Page Not Found</h2>
              <a href="/" className="text-brand-600 hover:underline">Go home</a>
            </div>
          } />
        </Routes>
      </main>
    </BrowserRouter>
  );
};

export default App;
