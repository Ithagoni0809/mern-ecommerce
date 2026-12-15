import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import {
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  Plus,
  Send,
  Truck,
  Check,
  Settings,
  Home,
  Phone,
} from 'lucide-react';

const STATUS_BADGE = {
  Delivered: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  'Out for Delivery': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  'In Transit': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  Dispatched: 'bg-[#F1EFEA] text-[#18181B] border-[#D6D3CD]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Processing: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
};

const SellerDashboard = () => {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sellerProfile, setSellerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: '',
    brand: '',
    stock: '',
    images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' }],
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ordersRes, prodRes, catRes, brandRes, profileRes] = await Promise.all([
        API.get('/sellers/orders'),
        API.get('/sellers/products'),
        API.get('/categories'),
        API.get('/brands'),
        API.get('/sellers/profile'),
      ]);

      setOrders(ordersRes.data.data || []);
      setProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setBrands(brandRes.data.data || []);
      setSellerProfile(profileRes.data.data);
    } catch (err) {
      console.error('Error loading seller dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/sellers/orders/${orderId}/status`, { orderStatus: newStatus });
      setStatusMessage(
        newStatus === 'Dispatched'
          ? 'Order packed at your outlet and marked as Dispatched.'
          : 'Order handed over to courier for customer doorstep delivery.'
      );
      setTimeout(() => setStatusMessage(''), 4000);
      setOrders(orders.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleCreateProductSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/sellers/products', {
        ...newProduct,
        price: Number(newProduct.price),
        discountPrice: newProduct.discountPrice ? Number(newProduct.discountPrice) : 0,
        stock: Number(newProduct.stock),
      });

      setStatusMessage('New product submitted for Admin review and approval.');
      setTimeout(() => setStatusMessage(''), 5000);
      setShowProductModal(false);
      setNewProduct({
        name: '',
        description: '',
        price: '',
        discountPrice: '',
        category: '',
        brand: '',
        stock: '',
        images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800' }],
      });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit product');
    }
  };

  const totalSales = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  if (loading) {
    return <div className="h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      
      {/* Merchant Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E3DC] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D]">
            <Store className="w-3.5 h-3.5" />
            <span>Merchant Outlet Operations</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">
            {sellerProfile?.storeName || 'Apex Tech Hyderabad · Outlet Dashboard'}
          </h1>
          <p className="text-xs text-[#57534E]">
            Accept customer orders, pack items at your outlet, and hand over to dispatch couriers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowProductModal(true)}
          className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Product for Approval</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-[#15803D] text-xs flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-[#E6E3DC] gap-6 text-xs sm:text-sm font-medium overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'orders' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Doorstep Orders ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'inventory' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Catalog & Stock ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'overview' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Revenue Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'settings' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Outlet Settings</span>
        </button>
      </div>

      {/* TAB 1: ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E3DC]">
            <h2 className="text-sm font-semibold text-[#18181B]">Incoming Customer Doorstep Orders ({orders.length})</h2>
            <p className="text-xs text-[#78716C] mt-0.5">Pack items at your outlet and mark ready for courier pickup</p>
          </div>

          <div className="overflow-x-auto">
            {orders.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#78716C] space-y-2">
                <ShoppingBag className="w-8 h-8 mx-auto text-[#A8A29E]" />
                <p>No customer orders in queue right now.</p>
              </div>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Tracking ID</th>
                    <th className="p-3.5 font-semibold">Customer Doorstep</th>
                    <th className="p-3.5 font-semibold">Items Ordered</th>
                    <th className="p-3.5 font-semibold">Amount</th>
                    <th className="p-3.5 font-semibold">Outlet Stage</th>
                    <th className="p-3.5 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-mono-code font-semibold text-[#C2410C]">
                        {ord.trackingNumber}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#18181B] flex items-center gap-1.5">
                          <Home className="w-3.5 h-3.5 text-[#78716C]" />
                          <span>{ord.shippingAddress?.fullName || ord.user?.name || 'Customer'}</span>
                        </div>
                        <div className="text-[#57534E] text-[11px]">
                          {ord.shippingAddress?.villageOrLocality}, {ord.shippingAddress?.mandalOrTehsil}
                        </div>
                        <div className="text-[#15803D] text-[11px] font-mono-code flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          <span>{ord.shippingAddress?.phone || '+91 98765 99999'}</span>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="space-y-0.5">
                          {ord.orderItems?.map((item, idx) => (
                            <div key={idx} className="text-[#18181B] truncate max-w-[180px]">
                              {item.name} <span className="text-[#78716C]">×{item.quantity}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold text-[#18181B] tabular-nums">${ord.totalPrice?.toFixed(2)}</div>
                        <span className="text-[#15803D] font-medium text-[11px]">
                          {ord.paymentMethod === 'Cash on Delivery' && !ord.isPaid ? 'COD Due' : 'Verified'}
                        </span>
                      </td>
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
                            onClick={() => handleUpdateOrderStatus(ord._id, 'Dispatched')}
                            className="bg-[#15803D] hover:bg-[#166534] text-white font-semibold px-3 py-1.5 rounded text-xs inline-flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" /> Pack at Outlet
                          </button>
                        )}
                        {ord.orderStatus === 'Dispatched' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateOrderStatus(ord._id, 'In Transit')}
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

      {/* TAB 2: INVENTORY */}
      {activeTab === 'inventory' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E3DC] flex justify-between items-center">
            <h2 className="text-sm font-semibold text-[#18181B]">Outlet Products ({products.length})</h2>
            <button
              type="button"
              onClick={() => setShowProductModal(true)}
              className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Submit Item
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#57534E]">
              <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                <tr>
                  <th className="p-3.5 font-semibold">Product Name</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Price</th>
                  <th className="p-3.5 font-semibold">Stock Units</th>
                  <th className="p-3.5 font-semibold">Admin Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E3DC]">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-[#F8F7F4]">
                    <td className="p-3.5 font-semibold text-[#18181B]">{p.name}</td>
                    <td className="p-3.5">{p.category?.name || 'Electronics'}</td>
                    <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${p.price?.toFixed(2)}</td>
                    <td className="p-3.5 font-mono-code">{p.stock} units</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                        p.approvalStatus === 'approved'
                          ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                          : p.approvalStatus === 'rejected'
                          ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                          : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                      }`}>
                        {p.approvalStatus || 'pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E3DC]">
          <div className="p-6 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Gross Outlet Revenue</span>
              <DollarSign className="w-4 h-4 text-[#15803D]" />
            </div>
            <div className="text-3xl font-bold text-[#18181B] tabular-nums">${totalSales.toFixed(2)}</div>
            <p className="text-xs text-[#78716C]">Total across outlet orders</p>
          </div>

          <div className="p-6 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Total Doorstep Orders</span>
              <ShoppingBag className="w-4 h-4 text-[#C2410C]" />
            </div>
            <div className="text-3xl font-bold text-[#18181B] tabular-nums">{orders.length}</div>
            <p className="text-xs text-[#78716C]">Customer requests processed</p>
          </div>

          <div className="p-6 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Outlet Listings</span>
              <Package className="w-4 h-4 text-[#18181B]" />
            </div>
            <div className="text-3xl font-bold text-[#18181B] tabular-nums">{products.length}</div>
            <p className="text-xs text-[#78716C]">Catalog items in inventory</p>
          </div>
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-[#E6E3DC] p-6 rounded-lg max-w-xl space-y-4 text-xs">
          <h2 className="text-sm font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
            Outlet Profile & Logistics Hub
          </h2>
          <div className="divide-y divide-[#E6E3DC] bg-[#F8F7F4] rounded border border-[#E6E3DC]">
            <div className="p-3.5 flex justify-between gap-4">
              <span className="text-[#78716C]">Merchant Store</span>
              <span className="font-semibold text-[#18181B]">{sellerProfile?.storeName || 'Apex Tech Hyderabad'}</span>
            </div>
            <div className="p-3.5 flex justify-between gap-4">
              <span className="text-[#78716C]">Outlet Contact Phone</span>
              <span className="font-mono-code text-[#15803D]">{sellerProfile?.contactPhone || '+91 98765 11112'}</span>
            </div>
            <div className="p-3.5 space-y-1">
              <div className="text-[#78716C]">Outlet Warehouse Location</div>
              <div className="text-[#18181B]">
                {sellerProfile?.businessAddress || 'Cherlapally Industrial Area, Ghatkesar Mandal, Medchal-Malkajgiri, Telangana - 501301'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-[#18181B]/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E6E3DC] max-w-lg w-full p-6 rounded-lg space-y-4 shadow-lg">
            <h2 className="text-base font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
              Submit Product for Outlet Inventory
            </h2>
            
            <form onSubmit={handleCreateProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Detailed specifications and features..."
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Price ($)</label>
                  <input
                    type="number"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="399.99"
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Discount ($)</label>
                  <input
                    type="number"
                    value={newProduct.discountPrice}
                    onChange={(e) => setNewProduct({ ...newProduct, discountPrice: e.target.value })}
                    placeholder="349.99"
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="25"
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Category</label>
                  <select
                    required
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Brand</label>
                  <select
                    required
                    value={newProduct.brand}
                    onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6E3DC]">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-4 py-2 text-xs">
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SellerDashboard;
