import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import {
  ShoppingBag,
  Heart,
  Search,
  Menu,
  X,
  LogOut,
  Package,
  Store,
  Truck,
  Shield,
  ChevronDown,
  ArrowRight,
  User,
} from 'lucide-react';

const ROLE_LABELS = {
  admin: 'Administrator',
  seller: 'Merchant',
  delivery: 'Delivery Partner',
  user: 'Customer',
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();

  const totalCartCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const wishlistCount = wishlist?.products?.length || 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    setShowDropdown(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E6E3DC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <span className="w-8 h-8 rounded bg-[#18181B] flex items-center justify-center font-bold text-white text-sm tracking-tight">
              B
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-[#18181B]">
              BharatKart
            </span>
          </Link>

          {/* Search Bar - Desktop */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <label htmlFor="desktop-search" className="sr-only">Search products</label>
              <input
                id="desktop-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, brands, or categories..."
                className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] text-sm pl-9 pr-4 py-2 rounded-md border border-[#E6E3DC] focus:outline-none focus:bg-white focus:border-[#C2410C] transition-colors"
              />
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
            </div>
          </form>

          {/* Primary Navigation */}
          <nav className="flex items-center gap-3 sm:gap-5" aria-label="Main navigation">
            <Link
              to="/products"
              className={`text-sm font-medium transition-colors hidden sm:block py-1 border-b-2 ${
                isActive('/products')
                  ? 'text-[#C2410C] border-[#C2410C]'
                  : 'text-[#57534E] border-transparent hover:text-[#18181B]'
              }`}
            >
              Catalog
            </Link>

            <Link
              to="/track-order"
              className={`text-sm font-medium transition-colors flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border ${
                isActive('/track-order')
                  ? 'bg-[#FFF7ED] border-[#FED7AA] text-[#C2410C]'
                  : 'bg-[#F8F7F4] border-[#E6E3DC] text-[#18181B] hover:border-[#D6D3CD]'
              }`}
            >
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Track Orders</span>
            </Link>

            {user?.role === 'delivery' ? (
              <Link
                to="/delivery/portal"
                className="px-3 py-1.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] text-xs font-semibold flex items-center gap-1.5 hover:bg-[#FEF3C7] transition-colors"
              >
                <Truck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Delivery Station</span>
              </Link>
            ) : (
              <div className="flex items-center gap-1 sm:gap-2">
                <Link
                  to="/wishlist"
                  aria-label={`Wishlist (${wishlistCount} items)`}
                  className="relative p-2 text-[#57534E] hover:text-[#18181B] rounded-md hover:bg-[#F1EFEA] transition-colors"
                >
                  <Heart className="w-5 h-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-[#C2410C] text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded flex items-center justify-center tabular-nums">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  aria-label={`Shopping cart (${totalCartCount} items)`}
                  className="relative p-2 text-[#57534E] hover:text-[#18181B] rounded-md hover:bg-[#F1EFEA] transition-colors"
                >
                  <ShoppingBag className="w-5 h-5" />
                  {totalCartCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 bg-[#18181B] text-white text-[10px] font-bold min-w-[16px] h-4 px-1 rounded flex items-center justify-center tabular-nums">
                      {totalCartCount}
                    </span>
                  )}
                </Link>
              </div>
            )}

            {/* User Account Menu */}
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  aria-expanded={showDropdown}
                  aria-haspopup="true"
                  className="flex items-center gap-2 pl-3 border-l border-[#E6E3DC] hover:opacity-85 transition-opacity"
                >
                  <div className="w-8 h-8 rounded bg-[#18181B] flex items-center justify-center font-semibold text-xs text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </div>

                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-semibold text-[#18181B] leading-tight">
                      {user.name}
                    </div>
                    <div className="text-[11px] text-[#78716C] flex items-center gap-1">
                      <span>{ROLE_LABELS[user.role] || user.role}</span>
                      <ChevronDown className="w-3 h-3" />
                    </div>
                  </div>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-72 rounded-lg bg-white border border-[#E6E3DC] shadow-sm py-2 z-50">
                    <div className="px-4 py-3 border-b border-[#E6E3DC] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#18181B] truncate">{user.name}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-[#F1EFEA] text-[#57534E] border border-[#E6E3DC]">
                          {ROLE_LABELS[user.role] || user.role}
                        </span>
                      </div>
                      <div className="text-xs text-[#78716C] truncate">{user.email}</div>
                    </div>

                    <div className="py-1.5 px-2 space-y-0.5 text-xs">
                      <Link
                        to="/profile"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#18181B] hover:bg-[#F8F7F4] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          <User className="w-4 h-4 text-[#57534E]" />
                          <span>Account & Address Settings</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#78716C]" />
                      </Link>

                      <Link
                        to="/track-order"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#18181B] hover:bg-[#F8F7F4] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          <Package className="w-4 h-4 text-[#57534E]" />
                          <span>Orders & Delivery OTP</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#78716C]" />
                      </Link>

                      <Link
                        to="/wishlist"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#18181B] hover:bg-[#F8F7F4] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          <Heart className="w-4 h-4 text-[#57534E]" />
                          <span>Saved Items</span>
                        </span>
                        <span className="font-mono-code font-semibold text-[#57534E]">{wishlistCount}</span>
                      </Link>

                      <Link
                        to="/cart"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#18181B] hover:bg-[#F8F7F4] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          <ShoppingBag className="w-4 h-4 text-[#57534E]" />
                          <span>Shopping Cart</span>
                        </span>
                        <span className="font-mono-code font-semibold text-[#57534E]">{totalCartCount}</span>
                      </Link>

                      {(user.role === 'seller' || user.role === 'admin') && (
                        <Link
                          to="/seller/dashboard"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] transition-colors mt-1"
                        >
                          <span className="flex items-center gap-2.5 font-semibold">
                            <Store className="w-4 h-4" />
                            <span>Merchant Dashboard</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      {(user.role === 'delivery' || user.role === 'admin') && (
                        <Link
                          to="/delivery/portal"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#B45309] bg-[#FFFBEB] hover:bg-[#FEF3C7] border border-[#FDE68A] transition-colors mt-1"
                        >
                          <span className="flex items-center gap-2.5 font-semibold">
                            <Truck className="w-4 h-4" />
                            <span>Delivery Station</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}

                      {user.role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center justify-between px-2.5 py-2 rounded-md text-[#C2410C] bg-[#FFF7ED] hover:bg-[#FFEDD5] border border-[#FED7AA] transition-colors mt-1"
                        >
                          <span className="flex items-center gap-2.5 font-semibold">
                            <Shield className="w-4 h-4" />
                            <span>Platform Administration</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>

                    <div className="pt-1.5 px-2 border-t border-[#E6E3DC]">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-[#B91C1C] hover:bg-[#FEF2F2] font-semibold text-xs transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-2 border-l border-[#E6E3DC]">
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#57534E] hover:text-[#18181B] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-primary text-xs py-2 px-3.5"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 text-[#57534E] hover:text-[#18181B] md:hidden rounded-md hover:bg-[#F1EFEA]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </nav>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#E6E3DC] px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit}>
            <div className="relative">
              <label htmlFor="mobile-search" className="sr-only">Search products</label>
              <input
                id="mobile-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full bg-[#F8F7F4] text-[#18181B] text-sm pl-9 pr-4 py-2 rounded-md border border-[#E6E3DC] focus:outline-none focus:border-[#C2410C]"
              />
              <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
            </div>
          </form>

          <div className="flex flex-col space-y-1 text-sm font-medium">
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-[#F8F7F4] text-[#18181B]"
            >
              Catalog
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-md hover:bg-[#F8F7F4] text-[#C2410C] font-semibold"
            >
              Track Orders & Delivery OTP
            </Link>
            {user && (
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md hover:bg-[#F8F7F4] text-[#18181B]"
              >
                Account & Address Settings
              </Link>
            )}
            {user?.role === 'seller' && (
              <Link
                to="/seller/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]"
              >
                Merchant Dashboard
              </Link>
            )}
            {user?.role === 'delivery' && (
              <Link
                to="/delivery/portal"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]"
              >
                Delivery Agent Station
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-md bg-[#FFF7ED] text-[#C2410C] border border-[#FED7AA]"
              >
                Platform Administration
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
