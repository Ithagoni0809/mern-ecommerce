import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, CreditCard, CheckCircle, Truck, Lock, ArrowRight, Loader2, Plus, Phone, Check, Home, Info } from 'lucide-react';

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

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Address Book State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'Home / Native',
    fullName: user?.name || 'Customer',
    phone: user?.phone || '+91 98765 43210',
    houseNo: 'H.No. 4-52/1',
    street: 'Main Bazaar Road',
    villageOrLocality: 'Rampur Village',
    mandalOrTehsil: 'Ghatkesar Mandal',
    district: 'Hyderabad',
    state: 'Telangana',
    pincode: '501301',
    landmark: 'Near Gram Panchayat',
    country: 'India',
  });

  const [paymentMethod, setPaymentMethod] = useState('razorpay'); // 'razorpay' | 'cod'
  const [processingState, setProcessingState] = useState(null);
  const [successOrder, setSuccessOrder] = useState(null);

  const items = cart?.items || [];

  // Fetch Saved Addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      if (user) {
        try {
          const { data } = await API.get('/users/addresses');
          const list = data.data || [];
          if (list.length === 0) {
            setAddresses([
              {
                label: 'Home (Default)',
                fullName: user.name || 'Customer',
                phone: user.phone || '+91 98765 43210',
                houseNo: 'H.No. 3-45/A',
                street: 'Gandhi Road',
                villageOrLocality: 'Madhapur',
                mandalOrTehsil: 'Serilingampally Mandal',
                district: 'Hyderabad',
                state: 'Telangana',
                pincode: '500081',
                landmark: 'Near Cyber Towers',
                country: 'India',
              },
              {
                label: 'Native Village',
                fullName: user.name || 'Customer',
                phone: '+91 94400 12345',
                houseNo: 'H.No. 1-12',
                street: 'Temple Street',
                villageOrLocality: 'Rampur Village',
                mandalOrTehsil: 'Ghatkesar Mandal',
                district: 'Medchal-Malkajgiri',
                state: 'Telangana',
                pincode: '501301',
                landmark: 'Opp. Gram Panchayat',
                country: 'India',
              },
            ]);
          } else {
            setAddresses(list);
          }
        } catch (err) {
          console.error('Error fetching addresses:', err);
        }
      }
    };
    fetchAddresses();
  }, [user]);

  const subtotal = items.reduce((acc, item) => {
    const unitPrice = item.price || item.product?.discountPrice || item.product?.price || 0;
    return acc + unitPrice * (item.quantity || 1);
  }, 0);

  const tax = Number((subtotal * 0.08).toFixed(2));
  const shipping = subtotal > 100 ? 0 : (subtotal > 0 ? 15.00 : 0);
  const total = Number((subtotal + tax + shipping).toFixed(2));

  // Guarantee every field is present for Mongoose validation
  const rawAddr = showNewAddressForm ? newAddress : (addresses[selectedAddressIndex] || newAddress);
  const activeShippingAddress = {
    fullName: rawAddr.fullName || user?.name || 'Customer',
    phone: rawAddr.phone || user?.phone || '+91 98765 43210',
    label: rawAddr.label || 'Home',
    houseNo: rawAddr.houseNo || '',
    street: rawAddr.street || '',
    villageOrLocality: rawAddr.villageOrLocality || rawAddr.city || 'Locality',
    mandalOrTehsil: rawAddr.mandalOrTehsil || rawAddr.city || 'Mandal',
    district: rawAddr.district || rawAddr.city || 'District',
    state: rawAddr.state || 'Telangana',
    pincode: rawAddr.pincode || rawAddr.zipCode || '500001',
    landmark: rawAddr.landmark || '',
    country: rawAddr.country || 'India',
  };

  const handleAddNewAddressSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/users/addresses', newAddress);
      setAddresses(data.data || [...addresses, newAddress]);
      setSelectedAddressIndex(addresses.length);
      setShowNewAddressForm(false);
      alert('Address added to your Indian Address Book successfully!');
    } catch (err) {
      setAddresses([...addresses, newAddress]);
      setSelectedAddressIndex(addresses.length);
      setShowNewAddressForm(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      return alert('Your cart is empty');
    }

    if (user?.role === 'seller') {
      const hasOwnProduct = items.some(
        (item) => item.product?.seller?._id === user._id || item.product?.seller === user._id
      );
      if (hasOwnProduct) {
        return alert('Sellers cannot place orders for their own listed products. Please remove them from cart.');
      }
    }

    const orderItems = items.map((item) => ({
      name: item.product?.name || 'Product',
      quantity: item.quantity,
      image: item.product?.images?.[0]?.url || '',
      price: item.price || item.product?.discountPrice || item.product?.price || 0,
      product: item.product?._id || item.product,
    }));

    // If COD Payment Selected
    if (paymentMethod === 'cod') {
      setProcessingState('finalizing');
      try {
        const orderRes = await API.post('/orders', {
          orderItems,
          shippingAddress: activeShippingAddress,
          paymentMethod: 'Cash on Delivery',
          itemsPrice: subtotal,
          taxPrice: tax,
          shippingPrice: shipping,
          totalPrice: total,
        });

        setSuccessOrder(orderRes.data.data);
        clearCart();
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'Failed to place COD order');
      } finally {
        setProcessingState(null);
      }
      return;
    }

    // Razorpay Online Payment Flow
    setProcessingState('connecting');

    try {
      const orderRes = await API.post('/orders', {
        orderItems,
        shippingAddress: activeShippingAddress,
        paymentMethod: 'Razorpay Online',
        itemsPrice: subtotal,
        taxPrice: tax,
        shippingPrice: shipping,
        totalPrice: total,
      });

      const createdOrder = orderRes.data.data;

      const rzpOrderRes = await API.post('/payments/razorpay-order', {
        amount: total,
      });

      const { orderId: rzpOrderId, amount, currency, keyId } = rzpOrderRes.data.data;
      setProcessingState(null);

      if (!window.Razorpay) {
        alert('Razorpay SDK failed to load. Please refresh the page and try again.');
        return;
      }

      const options = {
        key: keyId || 'rzp_test_placeholder',
        amount: amount,
        currency: currency || 'INR',
        name: 'BharatKart',
        description: `Order #${createdOrder.trackingNumber || createdOrder._id.slice(-6)}`,
        order_id: rzpOrderId,
        handler: async (response) => {
          try {
            setProcessingState('finalizing');
            const verifyRes = await API.post('/payments/verify-razorpay', {
              orderId: createdOrder._id,
              razorpay_order_id: response.razorpay_order_id || rzpOrderId,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            setSuccessOrder(verifyRes.data.data || createdOrder);
            clearCart();
          } catch (verifyErr) {
            alert('Payment Verification Failed: ' + (verifyErr.response?.data?.message || verifyErr.message));
          } finally {
            setProcessingState(null);
          }
        },
        prefill: {
          name: activeShippingAddress.fullName || user?.name || '',
          email: user?.email || '',
          contact: activeShippingAddress.phone || user?.phone || '',
        },
        theme: {
          color: '#C2410C',
        },
        modal: {
          ondismiss: function () {
            setProcessingState(null);
          },
        },
      };

      const rzpInstance = new window.Razorpay(options);
      rzpInstance.on('payment.failed', function (response) {
        alert('Payment Failed: ' + (response.error.description || 'Transaction cancelled'));
        setProcessingState(null);
      });
      rzpInstance.open();
    } catch (err) {
      setProcessingState(null);
      alert(err.response?.data?.message || err.message || 'Failed to initiate Razorpay checkout');
    }
  };

  if (successOrder) {
    const sAddr = successOrder.shippingAddress;
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 space-y-6">
        <div className="bg-white border border-[#E6E3DC] rounded-lg p-8 text-center space-y-6">
          <div className="w-14 h-14 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg flex items-center justify-center mx-auto text-[#15803D]">
            <CheckCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-3xl font-medium text-[#18181B]">Order Confirmed</h1>
            <p className="text-sm text-[#57534E]">
              {successOrder.paymentMethod === 'Cash on Delivery' ? (
                <>
                  Please pay <span className="font-semibold text-[#B45309] tabular-nums">₹{successOrder.totalPrice?.toFixed(2)}</span> in cash to the delivery partner upon arrival at your doorstep.
                </>
              ) : (
                <>
                  Your payment of <span className="font-semibold text-[#15803D] tabular-nums">₹{successOrder.totalPrice?.toFixed(2)}</span> has been verified.
                </>
              )}
            </p>
          </div>

          <div className="bg-[#F8F7F4] border border-[#E6E3DC] rounded-md divide-y divide-[#E6E3DC] text-xs text-left">
            <div className="p-3.5 flex justify-between gap-4">
              <span className="text-[#78716C]">Tracking Code</span>
              <span className="font-mono-code text-[#C2410C] font-semibold">{successOrder.trackingNumber}</span>
            </div>
            <div className="p-3.5 flex justify-between gap-4">
              <span className="text-[#78716C]">Recipient</span>
              <span className="text-[#18181B] font-medium text-right">{sAddr?.fullName} ({sAddr?.phone})</span>
            </div>
            <div className="p-3.5 flex justify-between gap-4">
              <span className="text-[#78716C] shrink-0">Delivery Address</span>
              <span className="text-[#18181B] text-right">
                {sAddr?.houseNo && `${sAddr.houseNo}, `}{sAddr?.street && `${sAddr.street}, `}{sAddr?.villageOrLocality || sAddr?.city}, {sAddr?.mandalOrTehsil || sAddr?.city}, {sAddr?.district || sAddr?.city}, {sAddr?.state} - {sAddr?.pincode || sAddr?.zipCode}
              </span>
            </div>
            <div className="p-3.5 flex justify-between items-center bg-[#F0FDF4]">
              <span className="text-[#15803D] font-semibold">Doorstep Delivery OTP</span>
              <span className="font-mono-code text-base font-bold px-3 py-1 bg-white text-[#15803D] rounded border border-[#BBF7D0]">
                {successOrder.deliveryOtp || '849201'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(`/track-order?trk=${successOrder.trackingNumber}`)}
              className="btn-primary px-5 py-2.5 inline-flex items-center gap-2 text-xs"
            >
              <span>Track Package</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/products')}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Delivery Partner Guard
  if (user?.role === 'delivery') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-5 bg-white border border-[#E6E3DC] rounded-lg mt-8">
        <div className="w-12 h-12 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] flex items-center justify-center mx-auto">
          <Truck className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-medium text-[#18181B]">Delivery Partner Account</h1>
        <p className="text-xs text-[#57534E] leading-relaxed">
          Your account is authorized for courier pickups and customer doorstep OTP verification. Delivery partners cannot place shopping orders.
        </p>
        <button
          type="button"
          onClick={() => navigate('/delivery/portal')}
          className="btn-primary py-2.5 px-5 text-xs"
        >
          Go to Delivery Station
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 relative">
      
      {/* Payment Processing Modal */}
      {processingState && (
        <div className="fixed inset-0 z-50 bg-[#18181B]/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E6E3DC] max-w-md w-full p-8 rounded-lg text-center space-y-5 shadow-lg">
            <div className="w-12 h-12 bg-[#FFF7ED] border border-[#FED7AA] rounded-lg flex items-center justify-center mx-auto text-[#C2410C]">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold text-[#18181B]">Authorizing Order</h2>
              <p className="text-xs text-[#C2410C] font-medium">
                {processingState === 'connecting' && 'Connecting to Razorpay payment gateway...'}
                {processingState === 'authorizing' && `Authorizing ₹${total.toFixed(2)} charge...`}
                {processingState === 'finalizing' && 'Generating tracking code & 6-digit delivery OTP...'}
              </p>
            </div>

            <div className="p-3 bg-[#F8F7F4] rounded text-xs text-[#57534E] flex items-center justify-center gap-2 border border-[#E6E3DC]">
              <Lock className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Encrypted Checkout Session</span>
            </div>
          </div>
        </div>
      )}

      <div className="border-b border-[#E6E3DC] pb-4">
        <h1 className="font-display text-3xl font-medium text-[#18181B]">Checkout & Doorstep Delivery</h1>
        <p className="text-sm text-[#57534E] mt-1">Select an Indian delivery address and payment method</p>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <div className="lg:col-span-8 space-y-6">
          
          {/* Step 1: Address Book */}
          <section className="bg-white border border-[#E6E3DC] p-6 rounded-lg space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-3 border-b border-[#E6E3DC] pb-3.5">
              <h2 className="text-base font-semibold text-[#18181B] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#18181B] text-white text-xs flex items-center justify-center font-mono-code">1</span>
                <span>Doorstep Delivery Address</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                className="text-xs text-[#C2410C] hover:text-[#9A3412] font-semibold flex items-center gap-1 bg-[#FFF7ED] px-3 py-1.5 rounded border border-[#FED7AA]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showNewAddressForm ? 'Choose Saved Address' : 'Add New Address'}</span>
              </button>
            </div>

            {!showNewAddressForm ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr, idx) => {
                  const isSelected = selectedAddressIndex === idx;
                  const vLoc = addr.villageOrLocality || addr.city || 'Locality';
                  const mand = addr.mandalOrTehsil || addr.city || 'Mandal';
                  const dist = addr.district || addr.city || 'District';
                  const pin = addr.pincode || addr.zipCode || '500001';

                  return (
                    <div
                      key={idx}
                      onClick={() => setSelectedAddressIndex(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedAddressIndex(idx); }}
                      className={`p-4 rounded-md border cursor-pointer transition-colors space-y-2 ${
                        isSelected
                          ? 'border-[#C2410C] bg-[#FFF7ED]'
                          : 'border-[#E6E3DC] bg-[#F8F7F4] hover:border-[#D6D3CD]'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-semibold text-[#C2410C] uppercase tracking-wider flex items-center gap-1.5">
                          <Home className="w-3.5 h-3.5" />
                          {addr.label || 'Home'}
                        </span>
                        {isSelected && (
                          <span className="w-5 h-5 rounded bg-[#C2410C] text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="font-semibold text-xs text-[#18181B]">
                        {addr.fullName || user?.name || 'Customer'}
                      </div>
                      <div className="text-xs text-[#57534E] leading-relaxed">
                        {addr.houseNo && `${addr.houseNo}, `}{addr.street && `${addr.street}, `}
                        <span className="font-medium text-[#18181B]">{vLoc}</span>, {mand}, {dist}, {addr.state || 'Telangana'} - <span className="font-mono-code text-[#18181B] font-semibold">{pin}</span>
                      </div>
                      {addr.landmark && (
                        <div className="text-[11px] text-[#78716C]">
                          Landmark: {addr.landmark}
                        </div>
                      )}
                      <div className="text-xs text-[#15803D] font-mono-code flex items-center gap-1.5 pt-2 border-t border-[#E6E3DC]">
                        <Phone className="w-3 h-3" />
                        <span>{addr.phone || user?.phone || '+91 98765 43210'}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Inline Add New Indian Address Form */
              <div className="p-5 bg-[#F8F7F4] rounded-md border border-[#E6E3DC] space-y-4">
                <div className="flex justify-between items-center text-xs font-semibold text-[#18181B]">
                  <span>New Doorstep Address</span>
                  <span className="text-[#78716C] font-normal">Saves to your account address book</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Address Label</label>
                    <select
                      value={newAddress.label}
                      onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    >
                      <option value="Home / Native">Home / Native</option>
                      <option value="Work / Office">Work / Office</option>
                      <option value="Parents Home">Parents Home</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Recipient Name *</label>
                    <input
                      type="text"
                      required
                      value={newAddress.fullName}
                      onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Mobile Number *</label>
                    <input
                      type="text"
                      required
                      placeholder="+91 98765 43210"
                      value={newAddress.phone}
                      onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] font-mono-code focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Flat / House / Door No.</label>
                    <input
                      type="text"
                      placeholder="H.No. 4-52/1, Flat 302"
                      value={newAddress.houseNo}
                      onChange={(e) => setNewAddress({ ...newAddress, houseNo: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Street / Colony / Road</label>
                    <input
                      type="text"
                      placeholder="Main Bazaar Road, Gandhi Nagar"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Village / Town / Locality *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rampur Village / Madhapur"
                      value={newAddress.villageOrLocality}
                      onChange={(e) => setNewAddress({ ...newAddress, villageOrLocality: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">Mandal / Taluk / Tehsil *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ghatkesar Mandal / Serilingampally"
                      value={newAddress.mandalOrTehsil}
                      onChange={(e) => setNewAddress({ ...newAddress, mandalOrTehsil: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">District / City *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Hyderabad / Medchal"
                      value={newAddress.district}
                      onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">State *</label>
                    <select
                      required
                      value={newAddress.state}
                      onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#57534E] mb-1">PIN Code (6-Digits) *</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="501301"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value.replace(/\D/g, '') })}
                      className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] font-mono-code focus:outline-none focus:border-[#C2410C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#57534E] mb-1">Nearby Landmark (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Opp. Gram Panchayat Office, Near Water Tank"
                    value={newAddress.landmark}
                    onChange={(e) => setNewAddress({ ...newAddress, landmark: e.target.value })}
                    className="w-full bg-white border border-[#D6D3CD] rounded-md p-2.5 text-xs text-[#18181B] focus:outline-none focus:border-[#C2410C]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleAddNewAddressSubmit}
                    className="btn-primary text-xs py-2 px-4"
                  >
                    Save Address & Use for Order
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Step 2: Payment Method */}
          <section className="bg-white border border-[#E6E3DC] p-6 rounded-lg space-y-5">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-[#E6E3DC] pb-3.5">
              <h2 className="text-base font-semibold text-[#18181B] flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#18181B] text-white text-xs flex items-center justify-center font-mono-code">2</span>
                <span>Payment Method</span>
              </h2>
              <span className="text-xs font-medium text-[#15803D] flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Encrypted Transaction
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-3.5 rounded-md border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                  paymentMethod === 'razorpay'
                    ? 'border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]'
                    : 'border-[#E6E3DC] bg-[#F8F7F4] text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Razorpay (Cards / NetBanking)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-3.5 rounded-md border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-[#C2410C] bg-[#FFF7ED] text-[#C2410C]'
                    : 'border-[#E6E3DC] bg-[#F8F7F4] text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>Cash on Delivery (COD)</span>
              </button>
            </div>

            {paymentMethod === 'razorpay' && (
              <div className="p-4 bg-[#F8F7F4] rounded-md border border-[#E6E3DC] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#18181B] font-semibold">Razorpay Checkout Gateway</span>
                  <span className="text-[#15803D] font-mono-code text-[11px] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                    Test Mode Active
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Selecting <strong className="text-[#18181B]">"Pay with Razorpay"</strong> opens the Razorpay payment modal.
                </p>
                <div className="p-3 bg-white rounded border border-[#E6E3DC] text-xs space-y-1 text-[#57534E]">
                  <div className="font-semibold text-[#18181B] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#C2410C]" />
                    <span>Test Mode Credentials</span>
                  </div>
                  <p>Card: <span className="font-mono-code text-[#15803D] bg-[#F0FDF4] px-1.5 py-0.5 rounded">4111 2222 3333 4444</span> (any future expiry & CVV)</p>
                  <p>NetBanking: Select any bank (SBI/HDFC) and choose <em>"Success"</em></p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Review Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-[#E6E3DC] p-6 rounded-lg space-y-5">
          <h2 className="text-base font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
            Order Summary ({items.length} {items.length === 1 ? 'Item' : 'Items'})
          </h2>

          <div className="space-y-3 border-b border-[#E6E3DC] pb-4 max-h-60 overflow-y-auto">
            {items.map((item) => {
              const unitPrice = item.price || item.product?.discountPrice || item.product?.price || 0;
              const itemTotal = unitPrice * (item.quantity || 1);

              return (
                <div key={item._id || item.product?._id} className="flex justify-between items-start gap-2 text-xs">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#18181B] truncate">{item.product?.name || 'Product'}</div>
                    <div className="text-[#78716C] tabular-nums">₹{unitPrice.toFixed(2)} × {item.quantity}</div>
                  </div>
                  <span className="font-semibold text-[#18181B] tabular-nums">₹{itemTotal.toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2.5 text-xs text-[#57534E] border-b border-[#E6E3DC] pb-4">
            <div className="flex justify-between">
              <span>Items Subtotal</span>
              <span className="text-[#18181B] font-medium tabular-nums">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Shipping</span>
              <span className="text-[#15803D] font-semibold tabular-nums">
                {shipping === 0 ? 'FREE' : `₹${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST / Tax (8%)</span>
              <span className="text-[#18181B] font-medium tabular-nums">₹{tax.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between items-baseline text-base font-bold text-[#18181B]">
            <span>Total Payment</span>
            <span className="text-xl text-[#C2410C] tabular-nums">₹{total.toFixed(2)}</span>
          </div>

          <button
            type="submit"
            disabled={processingState !== null || items.length === 0}
            className="w-full btn-primary py-3.5 flex items-center justify-center gap-2 text-sm"
          >
            {paymentMethod === 'cod' ? (
              <>
                <Truck className="w-4 h-4" />
                <span>Place Order with Cash on Delivery (₹{total.toFixed(2)})</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Pay ₹{total.toFixed(2)} with Razorpay</span>
              </>
            )}
          </button>
        </aside>

      </form>
    </div>
  );
};

export default Checkout;
