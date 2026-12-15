import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { User as UserIcon, Mail, Lock, ArrowRight, Phone, MapPin, Store, Truck, ShoppingBag, Home, Eye, EyeOff, AlertCircle } from 'lucide-react';

const INDIAN_STATES = [
  'Telangana',
  'Andhra Pradesh',
  'Karnataka',
  'Maharashtra',
  'Tamil Nadu',
  'Kerala',
  'Delhi',
  'Gujarat',
  'Uttar Pradesh',
  'West Bengal',
  'Madhya Pradesh',
  'Rajasthan',
  'Punjab',
  'Haryana',
  'Bihar',
  'Odisha',
  'Assam',
];

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    houseNo: '',
    street: '',
    villageOrLocality: '',
    mandalOrTehsil: '',
    district: '',
    state: 'Telangana',
    pincode: '',
    landmark: '',
    country: 'India',
    password: '',
    role: 'user',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const isCustomer = formData.role === 'user';
  const isSeller = formData.role === 'seller';
  const isDelivery = formData.role === 'delivery';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.phone.trim()) {
      return setError('Please enter a 10-digit mobile number for OTP notifications and verification');
    }
    if (!formData.villageOrLocality.trim() || !formData.mandalOrTehsil.trim()) {
      return setError(
        isSeller
          ? 'Please enter your Outlet Area/Zone and Mandal/Taluk'
          : isDelivery
          ? 'Please enter your Operating Hub and Mandal/Taluk'
          : 'Please enter your Village/Town and Mandal/Tehsil'
      );
    }
    if (!formData.district.trim() || !formData.pincode.trim()) {
      return setError('Please enter your District and 6-digit PIN Code');
    }

    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      if (!err.response) {
        setError('Unable to reach the server. Please check your internet connection and try again.');
      } else {
        const msg = err.response?.data?.message;
        if (msg) {
          setError(msg);
        } else if (err.response?.status === 409 || err.response?.status === 400) {
          setError('An account with this email already exists. Please use a different email or sign in instead.');
        } else if (err.response?.status === 422) {
          setError('Some required fields are missing or invalid. Please fill in all required fields correctly.');
        } else if (err.response?.status === 500) {
          setError('Server error. Please try again in a few moments.');
        } else {
          setError('Registration failed. Please check your details and try again.');
        }
      }
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl bg-white rounded-lg p-6 sm:p-8 border border-[#E6E3DC] space-y-6">
        
        {/* Header */}
        <div className="space-y-1.5 border-b border-[#E6E3DC] pb-5">
          <div className="w-9 h-9 rounded bg-[#18181B] flex items-center justify-center font-bold text-sm text-white">
            B
          </div>
          <h1 className="font-display text-2xl font-medium text-[#18181B]">
            {isCustomer && 'Create Customer Account'}
            {isSeller && 'Register Merchant Outlet'}
            {isDelivery && 'Register Delivery Partner'}
          </h1>
          <p className="text-xs text-[#57534E]">
            {isCustomer && 'Shop regional products with verified doorstep OTP delivery.'}
            {isSeller && 'Register your merchant store outlet and warehouse hub for order fulfillment.'}
            {isDelivery && 'Register as a regional courier partner for outlet pickups and doorstep handovers.'}
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          
          {/* Role Selector */}
          <div>
            <span className="block font-semibold text-[#18181B] mb-2">Account Type</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'user' })}
                className={`p-2.5 rounded-md border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isCustomer
                    ? 'border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]'
                    : 'border-[#E6E3DC] bg-[#F8F7F4] text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Customer</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'seller' })}
                className={`p-2.5 rounded-md border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isSeller
                    ? 'border-[#15803D] bg-[#F0FDF4] text-[#15803D]'
                    : 'border-[#E6E3DC] bg-[#F8F7F4] text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Merchant Outlet</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'delivery' })}
                className={`p-2.5 rounded-md border font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isDelivery
                    ? 'border-[#B45309] bg-[#FFFBEB] text-[#B45309]'
                    : 'border-[#E6E3DC] bg-[#F8F7F4] text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Delivery Partner</span>
              </button>
            </div>
          </div>

          {/* Identity Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-[#57534E] mb-1">
                {isSeller ? 'Merchant / Owner Name *' : isDelivery ? 'Agent Full Name *' : 'Customer Full Name *'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={isSeller ? 'e.g. Apex Tech Store' : 'e.g. Ramesh Kumar'}
                  className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] pl-9 pr-3 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
                <UserIcon className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">Email Address *</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={isSeller ? 'seller@example.com' : isDelivery ? 'delivery@example.com' : 'user@example.com'}
                  className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] pl-9 pr-3 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
                <Mail className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">
                {isCustomer ? 'Mobile Number (OTP) *' : isSeller ? 'Outlet Phone *' : 'Agent Contact *'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] pl-9 pr-3 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C] font-mono-code"
                />
                <Phone className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {/* Role-Based Indian Address Block */}
          <div className="p-4 rounded-md bg-[#F8F7F4] border border-[#E6E3DC] space-y-3">
            <div className="text-xs font-semibold flex items-center gap-1.5 text-[#18181B]">
              {isCustomer && (
                <>
                  <Home className="w-4 h-4 text-[#C2410C]" />
                  <span>Doorstep Delivery Address</span>
                </>
              )}
              {isSeller && (
                <>
                  <Store className="w-4 h-4 text-[#15803D]" />
                  <span>Merchant Outlet & Warehouse Location</span>
                </>
              )}
              {isDelivery && (
                <>
                  <Truck className="w-4 h-4 text-[#B45309]" />
                  <span>Operating Hub & Station Details</span>
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Outlet / Plot / Gala / Unit No.' : isDelivery ? 'Station / Hub Unit No.' : 'Flat / House / Door No.'}
                </label>
                <input
                  type="text"
                  value={formData.houseNo}
                  onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })}
                  placeholder={isSeller ? 'e.g. Plot 12, Gala 45, Phase II' : isDelivery ? 'e.g. Hub Station 3, Unit 10' : 'e.g. H.No. 4-52/1, Flat 302'}
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Industrial Road / Main Street' : isDelivery ? 'Station Sector / Road' : 'Street / Colony / Road'}
                </label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  placeholder={isSeller ? 'e.g. Industrial Area Road' : isDelivery ? 'e.g. Outer Ring Road' : 'e.g. Main Bazaar Road, Gandhi Nagar'}
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Outlet Area / Industrial Zone *' : isDelivery ? 'Operating Hub / Area *' : 'Village / Town / Locality *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.villageOrLocality}
                  onChange={(e) => setFormData({ ...formData, villageOrLocality: e.target.value })}
                  placeholder={isSeller ? 'e.g. Cherlapally Industrial Area' : isDelivery ? 'e.g. Gachibowli Hub' : 'e.g. Rampur Village / Madhapur'}
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Mandal / Taluk / Zone *' : isDelivery ? 'Mandal / Taluk *' : 'Mandal / Taluk / Tehsil *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.mandalOrTehsil}
                  onChange={(e) => setFormData({ ...formData, mandalOrTehsil: e.target.value })}
                  placeholder={isSeller ? 'e.g. Ghatkesar Mandal' : isDelivery ? 'e.g. Serilingampally' : 'e.g. Ghatkesar Mandal / Serilingampally'}
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">District / City *</label>
                <input
                  type="text"
                  required
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="e.g. Hyderabad / Medchal"
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">State *</label>
                <select
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full bg-white text-[#18181B] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">PIN Code (6-Digits) *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value.replace(/\D/g, '') })}
                  placeholder="e.g. 501301"
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] p-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C] font-mono-code"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">
                {isSeller ? 'Nearby Landmark / Gate (Optional)' : isDelivery ? 'Station Landmark (Optional)' : 'Nearby Landmark (Optional)'}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={formData.landmark}
                  onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                  placeholder={isSeller ? 'e.g. Opp. Industrial Phase II Gate' : isDelivery ? 'e.g. Near ORR Junction' : 'e.g. Near Gram Panchayat Office, Opp. Temple'}
                  className="w-full bg-white text-[#18181B] placeholder-[#78716C] pl-9 pr-3 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C]"
                />
                <MapPin className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              </div>
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="register-password" className="block font-medium text-[#57534E] mb-1">
              Account Password *
            </label>
            <div className="relative">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="At least 6 characters"
                className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] pl-9 pr-10 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
              <Lock className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[#78716C] hover:text-[#18181B]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-sm"
          >
            <span>
              {loading
                ? 'Creating Account...'
                : isCustomer
                ? 'Complete Customer Registration'
                : isSeller
                ? 'Register Merchant Outlet Account'
                : 'Register Delivery Partner Account'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-[#E6E3DC] text-center text-xs text-[#57534E]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#C2410C] font-semibold hover:underline">
            Sign In
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Register;
