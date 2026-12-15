import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { Truck, CheckCircle2, AlertCircle, AlertTriangle, Package, Clock, ShieldCheck, Search, KeyRound, Store } from 'lucide-react';

const STATUS_BADGE = {
  Delivered: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  'Out for Delivery': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  'In Transit': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  Dispatched: 'bg-[#F1EFEA] text-[#18181B] border-[#D6D3CD]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Processing: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
};

const DeliveryPortal = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // OTP Verification Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [otpInput, setOtpInput] = useState('');
  const [cashCollected, setCashCollected] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successToast, setSuccessToast] = useState('');

  const fetchDeliveryQueue = async () => {
    try {
      const { data } = await API.get('/delivery/orders');
      setOrders(data.data || []);
    } catch (err) {
      console.error('Error fetching delivery shipments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryQueue();
  }, []);

  const handleTriggerOtp = async (ord) => {
    setSelectedOrder(ord);
    setOtpInput('');
    setCashCollected(false);
    setModalError('');
    try {
      await API.post(`/delivery/orders/${ord._id}/generate-otp`);
      setSuccessToast('Doorstep Delivery OTP generated and sent to customer tracking screen.');
      setTimeout(() => setSuccessToast(''), 5000);
      fetchDeliveryQueue();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to generate OTP');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpInput.trim() || otpInput.length < 6) {
      return setModalError('Please enter the full 6-digit OTP code provided by the customer at doorstep');
    }

    const isCod = selectedOrder?.paymentMethod === 'Cash on Delivery' || !selectedOrder?.isPaid;
    if (isCod && !cashCollected) {
      return setModalError(`Please collect cash payment of $${selectedOrder?.totalPrice?.toFixed(2)} and confirm by checking the box below before verifying OTP.`);
    }

    setVerifying(true);
    setModalError('');
    try {
      await API.post(`/delivery/orders/${selectedOrder._id}/verify-otp`, {
        otp: otpInput.trim(),
      });
      setSuccessToast(`Package ${selectedOrder.trackingNumber} verified and delivered to customer doorstep.`);
      setTimeout(() => setSuccessToast(''), 5000);
      setSelectedOrder(null);
      setCashCollected(false);
      fetchDeliveryQueue();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Invalid 6-digit OTP entered. Ask customer to check their tracking screen.');
    } finally {
      setVerifying(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const term = search.toLowerCase();
    return (
      o.trackingNumber?.toLowerCase().includes(term) ||
      o.shippingAddress?.fullName?.toLowerCase().includes(term) ||
      o.shippingAddress?.villageOrLocality?.toLowerCase().includes(term) ||
      o.shippingAddress?.district?.toLowerCase().includes(term) ||
      o.seller?.storeName?.toLowerCase().includes(term) ||
      o.seller?.name?.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return <div className="h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E3DC] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B45309]">
            <Truck className="w-3.5 h-3.5" />
            <span>Courier Dispatch Station</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">Delivery Partner Station</h1>
          <p className="text-xs text-[#57534E]">
            Pick up parcels from merchant outlets and verify customer 6-digit OTP at doorstep.
          </p>
        </div>

        <span className="px-3 py-1.5 bg-[#F0FDF4] text-[#15803D] text-xs font-medium rounded border border-[#BBF7D0] inline-flex items-center gap-1.5 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4" />
          <span>OTP Verification Active</span>
        </span>
      </div>

      {successToast && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-[#15803D] text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Unified Horizontal Metrics Strip */}
      <div className="bg-white border border-[#E6E3DC] rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E3DC]">
        <div className="p-5 space-y-1">
          <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
            <span>Assigned Deliveries</span>
            <Package className="w-4 h-4 text-[#C2410C]" />
          </div>
          <div className="text-2xl font-bold text-[#18181B] tabular-nums">{orders.length}</div>
          <div className="text-xs text-[#78716C]">Across regional outlets</div>
        </div>

        <div className="p-5 space-y-1">
          <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
            <span>Pending Handover</span>
            <Clock className="w-4 h-4 text-[#B45309]" />
          </div>
          <div className="text-2xl font-bold text-[#18181B] tabular-nums">
            {orders.filter((o) => !o.isDelivered).length}
          </div>
          <div className="text-xs text-[#78716C]">Awaiting customer 6-digit OTP</div>
        </div>

        <div className="p-5 space-y-1">
          <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
            <span>Delivered</span>
            <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
          </div>
          <div className="text-2xl font-bold text-[#15803D] tabular-nums">
            {orders.filter((o) => o.isDelivered).length}
          </div>
          <div className="text-xs text-[#78716C]">Verified at doorstep</div>
        </div>
      </div>

      {/* Queue Controls & Table */}
      <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
        <div className="p-4 border-b border-[#E6E3DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#18181B]">Assigned Deliveries Queue</h2>
          <div className="relative w-full sm:w-80">
            <label htmlFor="delivery-search" className="sr-only">Filter deliveries</label>
            <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-2.5" />
            <input
              id="delivery-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by ID, customer, village, or outlet..."
              className="w-full bg-[#F8F7F4] text-[#18181B] placeholder-[#78716C] text-xs pl-9 pr-3 py-2 rounded-md border border-[#E6E3DC] focus:outline-none focus:bg-white focus:border-[#C2410C]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredOrders.length === 0 ? (
            <div className="p-12 text-center text-xs text-[#78716C]">
              No active shipment packages matching filter.
            </div>
          ) : (
            <table className="w-full text-left text-xs text-[#57534E]">
              <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                <tr>
                  <th className="p-3.5 font-semibold">Tracking Code</th>
                  <th className="p-3.5 font-semibold">Pickup Outlet</th>
                  <th className="p-3.5 font-semibold">Customer Doorstep</th>
                  <th className="p-3.5 font-semibold">Package Items</th>
                  <th className="p-3.5 font-semibold">Status</th>
                  <th className="p-3.5 font-semibold text-right">Handover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E3DC]">
                {filteredOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-[#F8F7F4] transition-colors">
                    <td className="p-3.5 font-mono-code font-semibold text-[#C2410C]">{ord.trackingNumber}</td>
                    
                    <td className="p-3.5">
                      <div className="font-semibold text-[#15803D] flex items-center gap-1">
                        <Store className="w-3.5 h-3.5" />
                        <span>{ord.seller?.storeName || (ord.seller?.name && ord.seller?.name !== 'seller' ? ord.seller?.name : 'Apex Tech Hyderabad')}</span>
                      </div>
                      <div className="text-[11px] text-[#78716C]">Cherlapally Hub, Ghatkesar</div>
                      {ord.seller?.phone && (
                        <div className="text-[11px] text-[#15803D] font-mono-code">{ord.seller.phone}</div>
                      )}
                    </td>

                    <td className="p-3.5">
                      <div className="font-semibold text-[#18181B]">{ord.shippingAddress?.fullName || ord.user?.name || 'Customer'}</div>
                      <div className="text-[11px] text-[#57534E] leading-snug max-w-[240px]">
                        {ord.shippingAddress?.houseNo && `${ord.shippingAddress.houseNo}, `}
                        <span className="font-semibold text-[#18181B]">{ord.shippingAddress?.villageOrLocality}</span>, {ord.shippingAddress?.mandalOrTehsil}, {ord.shippingAddress?.district}
                      </div>
                      <div className="text-[11px] text-[#15803D] font-mono-code">{ord.shippingAddress?.phone || ord.user?.phone}</div>
                    </td>

                    <td className="p-3.5">
                      {ord.orderItems?.map((item, idx) => (
                        <div key={idx} className="truncate max-w-[160px] text-[#18181B]">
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
                          <CheckCircle2 className="w-4 h-4" /> Delivered
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleTriggerOtp(ord)}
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

      {/* OTP Verification Modal */}
      {selectedOrder && (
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
                    Tracking: <span className="font-mono-code font-semibold text-[#C2410C]">{selectedOrder.trackingNumber}</span>
                  </p>
                </div>
              </div>
              
              <div className="p-3 bg-[#F8F7F4] border border-[#E6E3DC] rounded text-xs text-[#57534E] space-y-1">
                <div><span className="text-[#78716C]">Recipient:</span> <span className="font-semibold text-[#18181B]">{selectedOrder.shippingAddress?.fullName || 'Customer'}</span></div>
                <div><span className="text-[#78716C]">Doorstep:</span> {selectedOrder.shippingAddress?.villageOrLocality}, {selectedOrder.shippingAddress?.mandalOrTehsil} ({selectedOrder.shippingAddress?.phone})</div>
                {selectedOrder.shippingAddress?.landmark && (
                  <div className="text-[11px] text-[#78716C]">Landmark: {selectedOrder.shippingAddress.landmark}</div>
                )}
              </div>

              {(selectedOrder.paymentMethod === 'Cash on Delivery' || !selectedOrder.isPaid) && (
                <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-xs space-y-2">
                  <div className="flex justify-between items-center font-semibold text-[#B45309]">
                    <span className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Cash on Delivery Due</span>
                    <span className="text-sm font-bold text-[#18181B] tabular-nums">${selectedOrder.totalPrice?.toFixed(2)}</span>
                  </div>
                  <p className="text-[11px] text-[#78350F] leading-relaxed">
                    Collect <strong>${selectedOrder.totalPrice?.toFixed(2)}</strong> cash payment from the customer before completing delivery.
                  </p>
                  <label className="flex items-center gap-2 pt-1 cursor-pointer select-none text-[#18181B] font-medium text-xs bg-white p-2 rounded border border-[#FDE68A]">
                    <input
                      type="checkbox"
                      checked={cashCollected}
                      onChange={(e) => setCashCollected(e.target.checked)}
                      className="w-4 h-4 accent-[#C2410C] cursor-pointer"
                    />
                    <span>I confirm cash payment of ${selectedOrder.totalPrice?.toFixed(2)} is collected</span>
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

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label htmlFor="delivery-otp-input" className="block text-xs text-[#18181B] font-semibold mb-1.5 text-center">
                  Ask Customer for 6-Digit Doorstep OTP
                </label>
                <input
                  id="delivery-otp-input"
                  type="text"
                  required
                  maxLength={6}
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                  placeholder="849201"
                  className="w-full bg-[#F8F7F4] text-center tracking-[0.4em] text-2xl font-mono-code font-bold text-[#18181B] py-3 rounded-md border border-[#D6D3CD] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
                <p className="text-[11px] text-[#78716C] text-center mt-1.5">
                  The customer views this code on their order tracking screen.
                </p>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="flex-1 btn-secondary py-2.5 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={verifying || otpInput.length < 6}
                  className="flex-1 btn-primary py-2.5 text-xs"
                >
                  {verifying ? 'Verifying...' : 'Confirm Handover'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default DeliveryPortal;
