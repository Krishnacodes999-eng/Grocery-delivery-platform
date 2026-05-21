import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShoppingCart, User, LogOut, Menu, X, Package, LayoutDashboard, Truck } from 'lucide-react';
import { logout } from '../store/authSlice';
import { selectCartCount } from '../store/cartSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useSelector((s) => s.auth);
  const cartCount = useSelector(selectCartCount);
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
    setOpen(false);
  };

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setOpen(false)}
      className={`text-sm font-medium transition-colors hover:text-brand-600 ${location.pathname === to ? 'text-brand-600' : 'text-gray-600'}`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
            <Package className="w-4 h-4 text-white" />
          </div>
          <span className="font-display text-xl font-bold text-dark">FreshCart</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLink('/', 'Shop')}
          {isAuthenticated && user?.role === 'customer' && navLink('/my-orders', 'My Orders')}
          {isAuthenticated && user?.role === 'partner' && navLink('/partner', 'Deliveries')}
          {isAuthenticated && user?.role === 'admin' && navLink('/admin', 'Dashboard')}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {user?.role === 'customer' && (
                <Link to="/cart" className="relative p-2 hover:bg-gray-50 rounded-xl transition">
                  <ShoppingCart className="w-5 h-5 text-gray-600" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {cartCount}
                    </span>
                  )}
                </Link>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600 px-3 py-1.5 bg-gray-50 rounded-xl">
                <User className="w-4 h-4" />
                <span className="font-medium">{user?.name?.split(' ')[0]}</span>
                <span className="badge bg-brand-50 text-brand-700">{user?.role}</span>
              </div>
              <button onClick={handleLogout} className="p-2 hover:bg-red-50 rounded-xl transition text-gray-500 hover:text-red-500">
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary text-sm py-2">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm py-2">Get Started</Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
          {navLink('/', 'Shop')}
          {isAuthenticated && user?.role === 'customer' && (
            <>
              {navLink('/my-orders', 'My Orders')}
              <Link to="/cart" onClick={() => setOpen(false)} className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                <ShoppingCart className="w-4 h-4" /> Cart {cartCount > 0 && `(${cartCount})`}
              </Link>
            </>
          )}
          {isAuthenticated && user?.role === 'partner' && navLink('/partner', 'Deliveries')}
          {isAuthenticated && user?.role === 'admin' && navLink('/admin', 'Dashboard')}
          {isAuthenticated ? (
            <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-500 font-medium">
              <LogOut className="w-4 h-4" /> Logout
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary text-sm flex-1 text-center">Sign In</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="btn-primary text-sm flex-1 text-center">Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
