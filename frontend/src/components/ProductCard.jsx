import React from 'react';
import { ShoppingCart, Star, Package } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/cartSlice';

const CATEGORY_COLORS = {
  'Produce': 'bg-green-50 text-green-700',
  'Dairy & Eggs': 'bg-yellow-50 text-yellow-700',
  'Bakery': 'bg-amber-50 text-amber-700',
  'Meat & Seafood': 'bg-red-50 text-red-700',
  'Pantry Staples': 'bg-blue-50 text-blue-700',
  'Frozen Foods': 'bg-cyan-50 text-cyan-700',
};

const CATEGORY_EMOJI = {
  'Produce': '🥦',
  'Dairy & Eggs': '🥛',
  'Bakery': '🍞',
  'Meat & Seafood': '🐟',
  'Pantry Staples': '🫙',
  'Frozen Foods': '🧊',
};

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const discountedPrice = product.basePrice * (1 - (product.discountPercentage || 0) / 100);

  return (
    <div className="card group overflow-hidden">
      {/* Image / Emoji Area */}
      <div className="relative h-44 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
        {product.image ? (
          <img src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <span className="text-6xl">{CATEGORY_EMOJI[product.category] || '🛒'}</span>
        )}
        {product.discountPercentage > 0 && (
          <span className="absolute top-2 left-2 badge bg-red-500 text-white">
            -{product.discountPercentage}%
          </span>
        )}
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="badge bg-gray-200 text-gray-600 text-sm">Out of Stock</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2">{product.title}</h3>
          <span className={`badge shrink-0 ${CATEGORY_COLORS[product.category] || 'bg-gray-100 text-gray-600'}`}>
            {product.category}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
          <span className="text-xs text-gray-500">{product.ratings?.average?.toFixed(1) || '4.5'} ({product.ratings?.count || 0})</span>
          <span className="text-xs text-gray-400 ml-1">· {product.unit}</span>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="text-lg font-bold text-brand-600">₹{discountedPrice.toFixed(2)}</span>
            {product.discountPercentage > 0 && (
              <span className="text-xs text-gray-400 line-through ml-1.5">₹{product.basePrice.toFixed(2)}</span>
            )}
          </div>
          <span className={`text-xs font-medium ${product.totalStock < 10 ? 'text-orange-500' : 'text-gray-400'}`}>
            {product.totalStock < 10 && product.totalStock > 0 ? `Only ${product.totalStock} left` : `${product.totalStock} in stock`}
          </span>
        </div>

        {(!user || user.role === 'customer') && (
          <button
            disabled={!product.isAvailable}
            onClick={() => dispatch(addToCart(product))}
            className="w-full flex items-center justify-center gap-2 btn-primary text-sm py-2 disabled:opacity-40 disabled:cursor-not-allowed mt-1"
          >
            <ShoppingCart className="w-4 h-4" />
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
