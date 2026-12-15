import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import { User, Lock, Home, ShieldCheck, CheckCircle2, AlertCircle, Save, Eye, EyeOff, AlertTriangle, Mail, Loader2 } from 'lucide-react';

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

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    storeName: '',
    houseNo: '',
    street: '',
    villageOrLocality: '',
    mandalOrTehsil: '',
    district: '',
    state: 'Telangana',
    pincode: '',
    landmark: '',
  });

  // Password Update Fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Email Verification Resend State
  const [sendingVerification, setSendingVerification] = useState(false);
  const [verificationToast, setVerificationToast] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const isCustomer = !user || user.role === 'user';
  const isSeller = user?.role === 'seller';
  const isDelivery = user?.role === 'delivery';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data } = await API.get('/users/profile');
        const u = data.data;
        const addr = u.addresses?.[0] || {};
        setFormData({
          name: u.name || '',
          email: u.email || '',
          phone: u.phone || '',
          storeName: u.storeName || '',
          houseNo: addr.houseNo || '',
          street: addr.street || '',
          villageOrLocality: addr.villageOrLocality || '',
          mandalOrTehsil: addr.mandalOrTehsil || '',
          district: addr.district || '',
          state: addr.state || 'Telangana',
          pincode: addr.pincode || '',
          landmark: addr.landmark || '',
        });
      } catch (err) {
        console.error('Error fetching profile:', err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchUserData();
  }, [user]);

  const handleSendVerification = async () => {
    setSendingVerification(true);
    setVerificationToast('');
    try {
      await API.post('/auth/resend-verification', { email: user.email });
      setVerificationToast('Verification link sent to your email inbox. Please check your email.');
      setTimeout(() => setVerificationToast(''), 8000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to send verification link');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setSendingVerification(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage('');
    setErrorMessage('');

    if (!formData.name.trim()) {
      setSaving(false);
      return setErrorMessage('Full Name is required');
    }
    if (!formData.phone.trim()) {
      setSaving(false);
      return setErrorMessage('Mobile phone number is required');
    }

    if (newPassword.trim()) {
      if (newPassword.trim().length < 6) {
        setSaving(false);
        return setErrorMessage('New password must be at least 6 characters long');
      }
      if (newPassword !== confirmPassword) {
        setSaving(false);
        return setErrorMessage('New password and confirmation do not match');
      }
    }

    try {
      const payload = { ...formData };
      if (newPassword.trim()) {
        payload.newPassword = newPassword.trim();
        payload.currentPassword = currentPassword.trim();
      }

      const { data } = await API.put('/users/profile', payload);

      if (data.data) {
        updateUser(data.data);
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setSuccessMessage('Your profile, password, and address details have been updated.');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to update profile details');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="max-w-3xl mx-auto h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-[#E6E3DC] pb-5">
        <div className="w-12 h-12 bg-[#18181B] rounded-md flex items-center justify-center font-bold text-lg text-white shrink-0">
          {formData.name ? formData.name.charAt(0).toUpperCase() : 'U'}
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B]">
            {isCustomer && 'Account & Doorstep Address'}
            {isSeller && 'Merchant Store & Outlet Profile'}
            {isDelivery && 'Delivery Partner Profile & Hub'}
            {isAdmin && 'Platform Administrator Profile'}
          </h1>
          <p className="text-xs text-[#57534E] mt-0.5">
            Manage personal credentials, phone number, security password, and primary Indian address.
          </p>
        </div>
      </div>

      {/* Email Verification Status */}
      <div className={`p-4 rounded-lg border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        user?.isEmailVerified
          ? 'bg-[#F0FDF4] border-[#BBF7D0]'
          : 'bg-[#FFFBEB] border-[#FDE68A]'
      }`}>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {user?.isEmailVerified ? (
              <span className="px-2 py-0.5 bg-white text-[#15803D] text-xs font-semibold rounded border border-[#BBF7D0] inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Email Verified
              </span>
            ) : (
              <span className="px-2 py-0.5 bg-white text-[#B45309] text-xs font-semibold rounded border border-[#FDE68A] inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> Email Not Verified
              </span>
            )}
            <span className="text-xs text-[#18181B] font-mono-code">{user?.email}</span>
          </div>
          <p className="text-xs text-[#57534E]">
            {user?.isEmailVerified
              ? 'Your email address is verified for order notifications and security alerts.'
              : 'Verify your email address to secure your account.'}
          </p>
        </div>

        {!user?.isEmailVerified && (
          <button
            type="button"
            onClick={handleSendVerification}
            disabled={sendingVerification}
            className="btn-primary py-2 px-3.5 text-xs whitespace-nowrap inline-flex items-center gap-1.5"
          >
            {sendingVerification ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <Mail className="w-3.5 h-3.5" />
                <span>Send Verification Email</span>
              </>
            )}
          </button>
        )}
      </div>

      {verificationToast && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-[#15803D] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{verificationToast}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-[#15803D] text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-[#B91C1C] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-[#E6E3DC] rounded-lg p-6 sm:p-8 space-y-7">
        
        {/* Section 1: Basic Details */}
        <div className="space-y-4 text-xs">
          <h2 className="text-sm font-semibold text-[#18181B] flex items-center gap-2">
            <User className="w-4 h-4 text-[#C2410C]" />
            <span>1. Personal & Contact Information</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-[#57534E] mb-1">
                {isSeller ? 'Merchant Store / Owner Name *' : 'Full Name *'}
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs"
              />
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">Mobile Phone (For Order OTP) *</label>
              <input
                type="text"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs font-mono-code"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-[#57534E] mb-1">Account Email Address (Immutable)</label>
              <input
                type="email"
                disabled
                value={formData.email}
                className="w-full bg-[#F1EFEA] border border-[#E6E3DC] rounded-md p-2.5 text-[#78716C] text-xs cursor-not-allowed"
              />
            </div>

            {isSeller && (
              <div>
                <label className="block font-medium text-[#57534E] mb-1">Merchant Store Brand Name</label>
                <input
                  type="text"
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  placeholder="e.g. Apex Tech Hyderabad"
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs"
                />
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Indian Address Details */}
        <div className="space-y-4 text-xs pt-6 border-t border-[#E6E3DC]">
          <h2 className="text-sm font-semibold text-[#18181B] flex items-center gap-2">
            <Home className="w-4 h-4 text-[#C2410C]" />
            <span>
              2. {isCustomer && 'Primary Doorstep Delivery Address (Indian Format)'}
              {isSeller && 'Merchant Outlet & Regional Dispatch Hub Address'}
              {isDelivery && 'Operating Station & Transit Hub Location'}
              {isAdmin && 'Platform Headquarters Address'}
            </span>
          </h2>

          <div className="p-4 rounded-md bg-[#F8F7F4] border border-[#E6E3DC] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Outlet / Plot / Gala No.' : isDelivery ? 'Station / Unit No.' : 'Flat / House / Door No.'}
                </label>
                <input
                  type="text"
                  value={formData.houseNo}
                  onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })}
                  placeholder="e.g. H.No. 3-84/A, Flat 402"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">Street / Colony / Industrial Road</label>
                <input
                  type="text"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  placeholder="e.g. Gram Panchayat Main Road"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">
                  {isSeller ? 'Outlet Zone / Locality *' : 'Village / Town / Locality *'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.villageOrLocality}
                  onChange={(e) => setFormData({ ...formData, villageOrLocality: e.target.value })}
                  placeholder="e.g. Rampur Village / Madhapur"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">Mandal / Taluk / Tehsil *</label>
                <input
                  type="text"
                  required
                  value={formData.mandalOrTehsil}
                  onChange={(e) => setFormData({ ...formData, mandalOrTehsil: e.target.value })}
                  placeholder="e.g. Ghatkesar Mandal / Serilingampally"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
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
                  placeholder="e.g. Medchal-Malkajgiri / Hyderabad"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">State *</label>
                <select
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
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
                  placeholder="501301"
                  className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs font-mono-code"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">Nearby Landmark (Optional)</label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                placeholder="e.g. Near Gram Panchayat Office, Opp. Temple"
                className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:border-[#C2410C] text-xs"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Password Update */}
        <div className="space-y-4 text-xs pt-6 border-t border-[#E6E3DC]">
          <div>
            <h2 className="text-sm font-semibold text-[#18181B] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#C2410C]" />
              <span>3. Change Account Password (Optional)</span>
            </h2>
            <p className="text-[#78716C] mt-1">Leave blank if you do not wish to change your current password.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-[#57534E] mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 pr-9 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs"
                />
                <button
                  type="button"
                  aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-2.5 top-2.5 text-[#78716C] hover:text-[#18181B]"
                >
                  {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">New Password (Min 6 chars)</label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 pr-9 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs"
                />
                <button
                  type="button"
                  aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-2.5 top-2.5 text-[#78716C] hover:text-[#18181B]"
                >
                  {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#57534E] mb-1">Confirm New Password</label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 pr-9 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C] text-xs"
                />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-2.5 top-2.5 text-[#78716C] hover:text-[#18181B]"
                >
                  {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-xs"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Details...' : 'Save & Update Profile'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};

export default Profile;
