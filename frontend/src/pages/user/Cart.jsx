import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, ArrowRight, Plus, Minus, Truck } from 'lucide-react';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isDeliveryAgent = user?.role === 'delivery';
  const items = cart?.items || [];
  
  const subtotal = items.reduce((acc, item) => {
    const price = item.price || item.product?.discountPrice || item.product?.price || 0;
    return acc + price * (item.quantity || 1);
  }, 0);

  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 100 ? 0 : (subtotal > 0 ? 15.00 : 0);
  const grandTotal = Number((subtotal + tax + shipping).toFixed(2));

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-14 h-14 bg-[#F1EFEA] border border-[#E6E3DC] rounded-lg flex items-center justify-center mx-auto text-[#57534E]">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-medium text-[#18181B]">Your Shopping Cart is Empty</h1>
          <p className="text-sm text-[#57534E]">
            Browse our catalog and add items to begin checkout.
          </p>
        </div>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2 text-sm">
          <span>Browse Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between border-b border-[#E6E3DC] pb-4">
        <h1 className="font-display text-3xl font-medium text-[#18181B]">
          Shopping Cart <span className="text-[#78716C] text-xl font-normal">({items.length})</span>
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-medium text-[#78716C] hover:text-[#B91C1C] transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Cart Ledger */}
        <div className="lg:col-span-8 bg-white border border-[#E6E3DC] rounded-lg divide-y divide-[#E6E3DC]">
          {items.map((item) => {
            const product = item.product || {};
            const itemPrice = item.price || product.discountPrice || product.price || 0;
            const itemSubtotal = itemPrice * item.quantity;
            const image = product.images?.[0]?.url || 'https://via.placeholder.com/150';

            return (
              <div
                key={product._id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
              >
                <img
                  src={image}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded border border-[#E6E3DC] bg-[#F1EFEA] shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-1">
                  <Link to={`/products/${product._id}`}>
                    <h3 className="text-sm font-semibold text-[#18181B] hover:text-[#C2410C] transition-colors truncate">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="text-xs text-[#78716C] tabular-nums">Unit Price: ${itemPrice.toFixed(2)}</div>
                </div>

                <div className="flex items-center gap-2 bg-[#F8F7F4] border border-[#E6E3DC] rounded p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => updateQuantity(product._id, Math.max(1, item.quantity - 1))}
                    disabled={isDeliveryAgent}
                    className="p-1 rounded hover:bg-white text-[#57534E] disabled:opacity-40"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-semibold text-[#18181B] px-2 tabular-nums">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => updateQuantity(product._id, item.quantity + 1)}
                    disabled={isDeliveryAgent}
                    className="p-1 rounded hover:bg-white text-[#57534E] disabled:opacity-40"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="sm:text-right min-w-[90px]">
                  <div className="text-sm font-bold text-[#18181B] tabular-nums">${itemSubtotal.toFixed(2)}</div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(product._id)}
                    className="text-xs text-[#B91C1C] hover:underline mt-0.5 inline-block"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary Ledger */}
        <div className="lg:col-span-4 bg-white border border-[#E6E3DC] rounded-lg p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
            Order Summary
          </h2>

          <div className="space-y-2.5 text-sm border-b border-[#E6E3DC] pb-4">
            <div className="flex justify-between text-[#57534E]">
              <span>Items Subtotal</span>
              <span className="text-[#18181B] font-medium tabular-nums">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Estimated Shipping</span>
              <span className="text-[#15803D] font-medium tabular-nums">
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between text-[#57534E]">
              <span>Estimated Tax (8%)</span>
              <span className="text-[#18181B] font-medium tabular-nums">${tax.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline text-base font-bold text-[#18181B]">
            <span>Total</span>
            <span className="text-xl text-[#C2410C] tabular-nums">${grandTotal.toFixed(2)}</span>
          </div>

          {isDeliveryAgent ? (
            <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded text-xs space-y-1.5">
              <div className="font-semibold flex items-center gap-1.5 text-[#18181B]">
                <Truck className="w-4 h-4 text-[#B45309]" /> Delivery Partner Account
              </div>
              <p className="text-[#78350F]">
                Delivery accounts are reserved for logistics and OTP verification. Sign in with a Customer account to checkout.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-sm"
            >
              <span>Proceed to Checkout (${grandTotal.toFixed(2)})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default Cart;
