import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  Package,
  Search,
  CheckCircle2,
  Truck,
  AlertCircle,
  AlertTriangle,
  ShoppingBag,
  ArrowRight,
  Lock,
  KeyRound,
  Check,
  Send,
  Home,
  Store,
  Phone,
  ShieldCheck,
  Info,
} from 'lucide-react';

const STATUS_BADGE = {
  Delivered: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  'Out for Delivery': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  'In Transit': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  Dispatched: 'bg-[#F1EFEA] text-[#18181B] border-[#D6D3CD]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Processing: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
};

const OrderTracking = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [identifier, setIdentifier] = useState(searchParams.get('trk') || '');
  const [order, setOrder] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [sellerOrders, setSellerOrders] = useState([]);
  const [deliveryOrders, setDeliveryOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  // Delivery OTP Modal State
  const [selectedDeliveryOrder, setSelectedDeliveryOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [cashCollected, setCashCollected] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [modalError, setModalError] = useState('');

  const fetchRoleData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (user.role === 'delivery') {
        const { data } = await API.get('/delivery/orders');
        setDeliveryOrders(data.data || []);
      } else if (user.role === 'seller') {
        const { data } = await API.get('/sellers/orders');
        setSellerOrders(data.data || []);
      } else {
        const { data } = await API.get('/orders/my-orders');
        setCustomerOrders(data.data || []);
      }
    } catch (err) {
      console.error('Error fetching role order tracking data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoleData();
  }, [user]);

  useEffect(() => {
    const queryTrk = searchParams.get('trk');
    if (queryTrk) {
      setIdentifier(queryTrk);
      trackByIdentifier(queryTrk);
    }
  }, [searchParams]);

  const trackByIdentifier = async (trackCode) => {
    setError('');
    setOrder(null);
    const cleanCode = (trackCode || '').trim();
    if (!cleanCode) return;

    const allKnown = [...customerOrders, ...sellerOrders, ...deliveryOrders];
    const matched = allKnown.find((o) => o.trackingNumber === cleanCode || o._id === cleanCode);
    if (matched) setOrder(matched);

    setLoading(true);
    try {
      const { data } = await API.get(`/orders/track/${cleanCode}`);
      setOrder(data.data);
    } catch (err) {
      if (!matched) {
        setError(err.response?.data?.message || `No package found matching tracking ID: ${cleanCode}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    trackByIdentifier(identifier);
  };

  const handleSellerUpdateStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/sellers/orders/${orderId}/status`, { orderStatus: newStatus });
      setActionMessage(
        newStatus === 'Dispatched'
          ? 'Order packed at your outlet and marked as Dispatched.'
          : 'Order handed over to courier for customer doorstep delivery.'
      );
      setTimeout(() => setActionMessage(''), 4000);
      setSellerOrders(sellerOrders.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleDeliveryTriggerOtp = async (ord) => {
    setSelectedDeliveryOrder(ord);
    setOtpInput('');
    setCashCollected(false);
    setModalError('');
    try {
      await API.post(`/delivery/orders/${ord._id}/generate-otp`);
      setActionMessage('6-Digit Doorstep OTP dispatched to customer tracking screen.');
      setTimeout(() => setActionMessage(''), 5000);
      fetchRoleData();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to generate OTP');
    }
  };

  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otpInput.trim() || otpInput.length < 6) {
      return setModalError('Please enter the full 6-digit OTP provided by the customer at doorstep');
    }

    const isCod = selectedDeliveryOrder?.paymentMethod === 'Cash on Delivery' || !selectedDeliveryOrder?.isPaid;
    if (isCod && !cashCollected) {
      return setModalError(`Please collect cash payment of $${selectedDeliveryOrder?.totalPrice?.toFixed(2)} and confirm by checking the box below before verifying OTP.`);
    }

    setVerifyingOtp(true);
    setModalError('');
    try {
      await API.post(`/delivery/orders/${selectedDeliveryOrder._id}/verify-otp`, {
        otp: otpInput.trim(),
      });
      setActionMessage(`Package ${selectedDeliveryOrder.trackingNumber} verified and marked as Delivered.`);
      setTimeout(() => setActionMessage(''), 5000);
      setSelectedDeliveryOrder(null);
      setCashCollected(false);
      fetchRoleData();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Invalid 6-digit OTP code entered. Ask customer to check their tracking screen.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  const getStatusStep = (status) => {
    switch (status) {
      case 'Processing': return 1;
      case 'Dispatched': return 2;
      case 'In Transit': return 3;
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      default: return 1;
    }
  };

  const activeStep = order ? getStatusStep(order.orderStatus) : 1;
  const isCustomerView = !user || user.role === 'user';
  const isSellerView = user?.role === 'seller';
  const isDeliveryView = user?.role === 'delivery';
  const isDispatched = order && ['Dispatched', 'In Transit', 'Out for Delivery'].includes(order.orderStatus);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Role Header & Universal Search */}
      <div className="border-b border-[#E6E3DC] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
            <Package className="w-3.5 h-3.5" />
            <span>Shipment Dispatch & Verification</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">
            {isDeliveryView && 'Outlet Pickup & Doorstep Handover'}
            {isSellerView && 'Outlet Packing & Courier Dispatch'}
            {user?.role === 'admin' && 'Global Outlet & Doorstep Logistics'}
            {isCustomerView && 'Doorstep Order Tracking'}
          </h1>
          <p className="text-xs text-[#57534E]">
            {isDeliveryView && 'Pick up packages from merchant outlets and verify customer 6-digit OTP at doorstep.'}
            {isSellerView && 'Pack customer orders at your regional outlet and hand over to couriers.'}
            {isCustomerView && 'Follow shipment progress from outlet confirmation to verified doorstep OTP handover.'}
          </p>
        </div>

        <form onSubmit={handleTrackSubmit} className="flex gap-2 w-full lg:w-auto lg:min-w-[380px]">
          <div className="relative flex-1">
            <label htmlFor="tracking-lookup" className="sr-only">Tracking ID</label>
            <input
              id="tracking-lookup"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter Tracking ID (e.g. TRK-...)"
              className="w-full bg-white text-sm text-[#18181B] placeholder-[#78716C] pl-9 pr-3 py-2.5 rounded-md border border-[#D6D3CD] focus:outline-none focus:border-[#C2410C] font-mono-code"
            />
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-3" />
          </div>
          <button type="submit" disabled={loading} className="btn-primary py-2.5 px-4 text-xs whitespace-nowrap">
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>
      </div>

      {actionMessage && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-[#15803D] text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{actionMessage}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-[#B91C1C] text-xs flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Active Order Timeline */}
      {order && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap justify-between items-center gap-4 pb-5 border-b border-[#E6E3DC]">
            <div>
              <div className="text-xs text-[#78716C]">Package Tracking ID</div>
              <div className="text-lg font-mono-code font-bold text-[#18181B]">{order.trackingNumber}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-[#78716C] mb-1">Current Status</div>
              <span className={`inline-block px-2.5 py-1 text-xs font-semibold rounded border uppercase tracking-wide ${
                STATUS_BADGE[order.orderStatus] || STATUS_BADGE.Processing
              }`}>
                {order.orderStatus}
              </span>
            </div>
          </div>

          {/* Role & Status-Aware OTP Banner */}
          {order.orderStatus === 'Delivered' ? (
            <div className="p-4 rounded-md bg-[#F0FDF4] border border-[#BBF7D0] flex items-center gap-3 text-[#15803D] text-xs font-semibold">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>Doorstep Handover Verified with 6-Digit OTP and Delivered.</span>
            </div>
          ) : order.orderStatus === 'Cancelled' ? (
            <div className="p-4 rounded-md bg-[#FEF2F2] border border-[#FECACA] flex items-center gap-3 text-[#B91C1C] text-xs font-semibold">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>This order has been cancelled.</span>
            </div>
          ) : isDeliveryView ? (
            <div className="p-4 rounded-md bg-[#FFFBEB] border border-[#FDE68A] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#B45309] font-semibold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Doorstep Handover OTP Required</span>
                </div>
                <p className="text-xs text-[#78350F]">
                  Ask the customer for their 6-digit OTP upon arrival and verify it in your Delivery Queue.
                </p>
              </div>
              <div className="px-3 py-1.5 bg-white rounded border border-[#FDE68A] text-[#B45309] text-xs font-semibold flex items-center gap-1.5 shrink-0">
                <Lock className="w-3.5 h-3.5" />
                <span>OTP Held by Customer</span>
              </div>
            </div>
          ) : isCustomerView && isDispatched && order.deliveryOtp ? (
            <div className="p-4 rounded-md bg-[#FFF7ED] border border-[#FED7AA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#C2410C] font-semibold text-sm">
                  <KeyRound className="w-4 h-4" />
                  <span>Your Doorstep Delivery OTP</span>
                </div>
                <p className="text-xs text-[#57534E]">
                  Share this 6-digit code with the courier partner upon arrival at your doorstep to confirm delivery.
                </p>
              </div>

              <div className="font-mono-code text-2xl font-bold tracking-widest text-[#18181B] bg-white px-5 py-2 rounded-md border border-[#FED7AA] text-center shrink-0">
                {order.deliveryOtp}
              </div>
            </div>
          ) : isCustomerView && order.orderStatus === 'Processing' ? (
            <div className="p-4 rounded-md bg-[#F8F7F4] border border-[#E6E3DC] flex items-center gap-3 text-[#57534E] text-xs">
              <Info className="w-4 h-4 text-[#C2410C] shrink-0" />
              <span>
                Order is confirmed and being packed at the regional merchant outlet. Your <strong className="text-[#18181B]">Doorstep Delivery OTP</strong> will appear here once dispatched.
              </span>
            </div>
          ) : null}

          {/* Progress Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-2">
            {[
              { step: 1, label: isSellerView ? 'Received at Outlet' : 'Order Confirmed' },
              { step: 2, label: isSellerView ? 'Packed at Outlet' : 'Dispatched' },
              { step: 3, label: 'In Transit to Doorstep' },
              { step: 4, label: 'Delivered at Doorstep' },
            ].map((item) => {
              const completed = activeStep >= item.step && order.orderStatus !== 'Cancelled';
              const isFinal = item.step === 4 && completed;
              return (
                <div key={item.step} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-7 h-7 rounded flex items-center justify-center font-mono-code font-bold text-xs border ${
                      isFinal
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : completed
                        ? 'bg-[#C2410C] text-white border-[#C2410C]'
                        : 'bg-[#F8F7F4] text-[#78716C] border-[#E6E3DC]'
                    }`}>
                      {completed ? <Check className="w-3.5 h-3.5" /> : item.step}
                    </span>
                    <div className={`h-0.5 flex-1 ${completed ? (isFinal ? 'bg-[#15803D]' : 'bg-[#C2410C]') : 'bg-[#E6E3DC]'}`} />
                  </div>
                  <div className={`text-xs font-medium ${completed ? 'text-[#18181B]' : 'text-[#78716C]'}`}>
                    {item.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Role-Aware Address Panels */}
          <div className={`grid gap-4 text-xs pt-5 border-t border-[#E6E3DC] ${isCustomerView ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {!isCustomerView && (
              <div className="p-4 rounded-md bg-[#F8F7F4] border border-[#E6E3DC] space-y-2">
                <div className="text-[#15803D] font-semibold flex items-center gap-1.5">
                  <Store className="w-4 h-4" />
                  <span>{isSellerView ? 'Your Outlet / Warehouse Details' : 'Pickup Merchant Outlet'}</span>
                </div>
                <div className="text-[#18181B] font-semibold">
                  {order.seller?.storeName || (order.seller?.name && order.seller?.name !== 'seller' ? order.seller?.name : 'Apex Tech Hyderabad (Regional Outlet)')}
                </div>
                <div className="text-[#57534E] leading-relaxed">
                  Warehouse Hub: <span className="text-[#18181B] font-medium">Cherlapally Industrial Area</span>, Ghatkesar Mandal, Medchal-Malkajgiri, Telangana
                </div>
                <div className="text-[#15803D] font-mono-code flex items-center gap-1.5 pt-2 border-t border-[#E6E3DC]">
                  <Phone className="w-3 h-3" />
                  <span>{order.seller?.phone || '+91 98765 11112'}</span>
                </div>
              </div>
            )}

            <div className="p-4 rounded-md bg-[#F8F7F4] border border-[#E6E3DC] space-y-2">
              <div className="text-[#C2410C] font-semibold flex items-center gap-1.5">
                <Home className="w-4 h-4" />
                <span>{isCustomerView ? 'Your Doorstep Delivery Address' : 'Customer Doorstep Destination'}</span>
              </div>
              <div className="text-[#18181B] font-semibold">
                {order.shippingAddress?.fullName || 'Customer'} · <span className="font-mono-code text-[#15803D]">{order.shippingAddress?.phone || '+91 98765 99999'}</span>
              </div>
              <div className="text-[#57534E] leading-relaxed">
                {order.shippingAddress?.houseNo && `${order.shippingAddress.houseNo}, `}
                {order.shippingAddress?.street && `${order.shippingAddress.street}, `}
                <span className="font-semibold text-[#18181B]">{order.shippingAddress?.villageOrLocality || 'Rampur Village'}</span>, {order.shippingAddress?.mandalOrTehsil || 'Ghatkesar Mandal'}, {order.shippingAddress?.district || 'Medchal-Malkajgiri'}, {order.shippingAddress?.state || 'Telangana'} - <span className="font-mono-code font-semibold text-[#18181B]">{order.shippingAddress?.pincode || '501301'}</span>
              </div>
              {order.shippingAddress?.landmark && (
                <div className="text-[11px] text-[#78716C]">
                  Landmark: {order.shippingAddress.landmark}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delivery Agent Workflow */}
      {isDeliveryView && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-base font-semibold text-[#18181B] flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#B45309]" />
              <span>Assigned Delivery Queue ({deliveryOrders.length})</span>
            </h2>
            <span className="text-xs text-[#78716C]">Verify 6-digit OTP at customer doorstep</span>
          </div>

          <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-x-auto">
            {deliveryOrders.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#78716C]">No delivery packages in queue.</div>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Tracking Code</th>
                    <th className="p-3.5 font-semibold">Pickup Outlet</th>
                    <th className="p-3.5 font-semibold">Customer Doorstep</th>
                    <th className="p-3.5 font-semibold">Items</th>
                    <th className="p-3.5 font-semibold">Status</th>
                    <th className="p-3.5 font-semibold text-right">Handover</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {deliveryOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-mono-code font-semibold text-[#C2410C]">{ord.trackingNumber}</td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#15803D] flex items-center gap-1">
                          <Store className="w-3.5 h-3.5" />
                          <span>{ord.seller?.storeName || (ord.seller?.name && ord.seller?.name !== 'seller' ? ord.seller?.name : 'Apex Tech Hyderabad Outlet')}</span>
                        </div>
                        <div className="text-[11px] text-[#78716C]">Cherlapally Hub, Ghatkesar</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#18181B]">{ord.shippingAddress?.fullName || ord.user?.name || 'Customer'}</div>
                        <div className="text-[11px] text-[#57534E] truncate max-w-[220px]">
                          {ord.shippingAddress?.villageOrLocality}, {ord.shippingAddress?.mandalOrTehsil} ({ord.shippingAddress?.phone})
                        </div>
                      </td>
                      <td className="p-3.5">
                        {ord.orderItems?.map((item, i) => (
                          <div key={i} className="truncate max-w-[150px] text-[#18181B]">
                            {item.name} <span className="text-[#78716C]">×{item.quantity}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border whitespace-nowrap inline-block ${
                          STATUS_BADGE[ord.orderStatus] || STATUS_BADGE.Processing
                        }`}>
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {ord.isDelivered ? (
                          <span className="text-[#15803D] font-semibold inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5" /> Delivered
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleDeliveryTriggerOtp(ord)}
                            className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            <span>Collect OTP</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Seller Workflow */}
      {isSellerView && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h2 className="text-base font-semibold text-[#18181B] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#15803D]" />
              <span>Outlet Order Fulfillment & Dispatch ({sellerOrders.length})</span>
            </h2>
            <span className="text-xs text-[#78716C]">Pack items at outlet and dispatch to courier</span>
          </div>

          <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-x-auto">
            {sellerOrders.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#78716C]">No customer orders received yet.</div>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Tracking Code</th>
                    <th className="p-3.5 font-semibold">Customer Doorstep</th>
                    <th className="p-3.5 font-semibold">Items</th>
                    <th className="p-3.5 font-semibold">Amount</th>
                    <th className="p-3.5 font-semibold">Stage</th>
                    <th className="p-3.5 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {sellerOrders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-mono-code font-semibold text-[#C2410C]">{ord.trackingNumber}</td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#18181B]">{ord.shippingAddress?.fullName || ord.user?.name || 'Customer'}</div>
                        <div className="text-[11px] text-[#78716C]">{ord.shippingAddress?.villageOrLocality}, {ord.shippingAddress?.mandalOrTehsil}</div>
                      </td>
                      <td className="p-3.5">
                        {ord.orderItems?.map((item, idx) => (
                          <div key={idx} className="truncate max-w-[180px] text-[#18181B]">
                            {item.name} <span className="text-[#78716C]">×{item.quantity}</span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${ord.totalPrice?.toFixed(2)}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                          STATUS_BADGE[ord.orderStatus] || STATUS_BADGE.Processing
                        }`}>
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {ord.orderStatus === 'Processing' && (
                          <button
                            type="button"
                            onClick={() => handleSellerUpdateStatus(ord._id, 'Dispatched')}
                            className="bg-[#15803D] hover:bg-[#166534] text-white font-semibold px-3 py-1.5 rounded text-xs inline-flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" /> Pack at Outlet
                          </button>
                        )}
                        {ord.orderStatus === 'Dispatched' && (
                          <button
                            type="button"
                            onClick={() => handleSellerUpdateStatus(ord._id, 'In Transit')}
                            className="btn-primary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                          >
                            <Send className="w-3.5 h-3.5" /> Handover to Courier
                          </button>
                        )}
                        {(ord.orderStatus === 'In Transit' || ord.orderStatus === 'Out for Delivery') && (
                          <span className="text-[#B45309] font-medium text-xs inline-flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5" /> En Route
                          </span>
                        )}
                        {ord.orderStatus === 'Delivered' && (
                          <span className="text-[#15803D] font-medium text-xs inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Customer Placed Orders */}
      {isCustomerView && (
        <div className="space-y-4">
          {user ? (
            <>
              <div className="flex flex-wrap justify-between items-center gap-2">
                <h2 className="text-base font-semibold text-[#18181B] flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#C2410C]" />
                  <span>My Placed Orders ({customerOrders.length})</span>
                </h2>
                <span className="text-xs text-[#78716C]">Select any order to view timeline and OTP</span>
              </div>

              {customerOrders.length === 0 ? (
                <div className="bg-white border border-[#E6E3DC] rounded-lg p-10 text-center space-y-3">
                  <Package className="w-8 h-8 text-[#78716C] mx-auto" />
                  <p className="text-xs text-[#57534E]">You have no placed orders under this account.</p>
                  <Link to="/products" className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1.5">
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                <div className="bg-white border border-[#E6E3DC] rounded-lg divide-y divide-[#E6E3DC]">
                  {customerOrders.map((ord) => (
                    <div
                      key={ord._id || ord.trackingNumber}
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        setIdentifier(ord.trackingNumber);
                        trackByIdentifier(ord.trackingNumber);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          setIdentifier(ord.trackingNumber);
                          trackByIdentifier(ord.trackingNumber);
                        }
                      }}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-[#F8F7F4] transition-colors group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-code font-semibold text-sm text-[#C2410C]">
                            {ord.trackingNumber}
                          </span>
                          <span className="text-xs text-[#78716C]">
                            {new Date(ord.createdAt || Date.now()).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-xs text-[#57534E] tabular-nums">
                          {ord.orderItems?.length || 1} Item(s) · Total: <span className="font-semibold text-[#18181B]">${ord.totalPrice?.toFixed(2) || '299.99'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                          STATUS_BADGE[ord.orderStatus] || STATUS_BADGE.Processing
                        }`}>
                          {ord.orderStatus || 'Processing'}
                        </span>
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#18181B] group-hover:text-[#C2410C] transition-colors">
                          <span>View Timeline</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-[#E6E3DC] rounded-lg p-8 text-center space-y-3">
              <Lock className="w-7 h-7 text-[#57534E] mx-auto" />
              <h2 className="text-base font-semibold text-[#18181B]">Sign In to View Your Orders</h2>
              <p className="text-xs text-[#57534E] max-w-md mx-auto">
                Sign in with your customer account to view placed orders, or enter a tracking code above to look up a specific delivery.
              </p>
              <div className="pt-2">
                <Link to="/login" className="btn-primary text-xs py-2.5 px-5 inline-block">
                  Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Delivery OTP Verification Modal */}
      {selectedDeliveryOrder && (
        <div className="fixed inset-0 z-50 bg-[#18181B]/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E6E3DC] max-w-md w-full p-6 rounded-lg space-y-5 shadow-lg">
            <div className="space-y-3">
              <div className="flex items-center gap-3 border-b border-[#E6E3DC] pb-3">
                <div className="w-10 h-10 bg-[#FFF7ED] border border-[#FED7AA] rounded-md flex items-center justify-center text-[#C2410C] shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#18181B]">Verify Customer Doorstep OTP</h3>
                  <p className="text-xs text-[#57534E]">
                    Tracking: <span className="font-mono-code font-semibold text-[#C2410C]">{selectedDeliveryOrder.trackingNumber}</span>
                  </p>
                </div>
              </div>

              <div className="p-3 bg-[#F8F7F4] border border-[#E6E3DC] rounded text-xs text-[#57534E] space-y-1">
                <div><span className="text-[#78716C]">Recipient:</span> <span className="font-semibold text-[#18181B]">{selectedDeliveryOrder.shippingAddress?.fullName || 'Customer'}</span></div>
                <div><span className="text-[#78716C]">Doorstep:</span> {selectedDeliveryOrder.shippingAddress?.villageOrLocality}, {selectedDeliveryOrder.shippingAddress?.mandalOrTehsil} ({selectedDeliveryOrder.shippingAddress?.phone})</div>
                {selectedDeliveryOrder.shippingAddress?.landmark && (
                  <div className="text-[11px] text-[#78716C]">Landmark: {selectedDeliveryOrder.shippingAddress.landmark}</div>
                )}
              </div>

              {(selectedDeliveryOrder.paymentMethod === 'Cash on Delivery' || !selectedDeliveryOrder.isPaid) && (
                <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-xs space-y-2">
                  <div className="flex justify-between items-center font-semibold text-[#B45309]">
                    <span className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Cash on Delivery Due</span>
                    <span className="text-sm font-bold text-[#18181B] tabular-nums">${selectedDeliveryOrder.totalPrice?.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-[#78350F]">
                    Collect <strong>${selectedDeliveryOrder.totalPrice?.toFixed(2)}</strong> cash payment from the customer before completing delivery.
                  </p>
                  <label className="flex items-center gap-2 pt-1 cursor-pointer select-none text-[#18181B] font-medium text-xs bg-white p-2 rounded border border-[#FDE68A]">
                    <input
                      type="checkbox"
                      checked={cashCollected}
                      onChange={(e) => setCashCollected(e.target.checked)}
                      className="w-4 h-4 accent-[#C2410C] cursor-pointer"
                    />
                    <span>I confirm cash payment of ${selectedDeliveryOrder.totalPrice?.toFixed(2)} is collected</span>
                  </label>
                </div>
              )}
            </div>

            {modalError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded text-[#B91C1C] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOtpSubmit} className="space-y-4">
              <div>
                <label htmlFor="tracking-otp-input" className="block text-xs text-[#18181B] font-semibold mb-1.5 text-center">
                  Enter 6-Digit OTP Provided by Customer
                </label>
                <input
                  id="tracking-otp-input"
                  type="text"
                  required
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="849201"
                  className="w-full bg-[#F8F7F4] text-center tracking-[0.4em] text-2xl font-mono-code font-bold text-[#18181B] py-3 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
                <p className="text-[11px] text-[#78716C] text-center mt-1.5">
                  The customer sees this code on their live order tracking screen.
                </p>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedDeliveryOrder(null)}
                  className="flex-1 btn-secondary py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifyingOtp || otpInput.length < 6}
                  className="flex-1 btn-primary py-2.5 text-xs"
                >
                  {verifyingOtp ? 'Verifying...' : 'Confirm Handover'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default OrderTracking;
