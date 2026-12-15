import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E6E3DC] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#18181B] flex items-center justify-center font-bold text-white text-xs">
                B
              </span>
              <span className="font-display text-lg font-semibold tracking-tight text-[#18181B]">
                BharatKart
              </span>
            </div>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Multi-vendor Indian commerce platform built around regional merchant routing and 6-digit doorstep OTP verification.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#18181B] uppercase tracking-wider mb-3">Marketplace</h4>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li><Link to="/products" className="hover:text-[#C2410C] transition-colors">All Products</Link></li>
              <li><Link to="/products?sort=newest" className="hover:text-[#C2410C] transition-colors">New Arrivals</Link></li>
              <li><Link to="/products?rating=4" className="hover:text-[#C2410C] transition-colors">Top Rated</Link></li>
              <li><Link to="/seller-portal" className="hover:text-[#C2410C] transition-colors">Sell on BharatKart</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#18181B] uppercase tracking-wider mb-3">Orders & Account</h4>
            <ul className="space-y-2 text-sm text-[#57534E]">
              <li><Link to="/cart" className="hover:text-[#C2410C] transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#C2410C] transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/track-order" className="hover:text-[#C2410C] transition-colors">Track Orders</Link></li>
              <li><Link to="/profile" className="hover:text-[#C2410C] transition-colors">Account Settings</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-[#18181B] uppercase tracking-wider mb-3">Security & Payments</h4>
            <p className="text-xs text-[#57534E] leading-relaxed mb-3">
              Authenticated with JWT session tokens, bcrypt password hashing, and Razorpay signature verification.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#F0FDF4] text-[#15803D] text-xs font-medium rounded border border-[#BBF7D0]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Razorpay Verified</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E6E3DC] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#78716C]">
          <span>© {new Date().getFullYear()} BharatKart. All rights reserved.</span>
          <span>Regional Fulfillment · Doorstep Handover Verification</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
