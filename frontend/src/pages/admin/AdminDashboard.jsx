import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { Shield, Package, Users, ShoppingBag, DollarSign, Plus, Clock, Store, Star } from 'lucide-react';

const STATUS_BADGE = {
  Delivered: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
  'In Transit': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  'Out for Delivery': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA]',
  Dispatched: 'bg-[#F1EFEA] text-[#18181B] border-[#D6D3CD]',
  Cancelled: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Processing: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState('sellerRequests');
  const [usersList, setUsersList] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [sellerRequests, setSellerRequests] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Product Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    discountPrice: '',
    category: '',
    brand: '',
    stock: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, prodRes, orderRes, catRes, brandRes, sellerReqRes, pendingProdRes] =
        await Promise.all([
          API.get('/admin/stats'),
          API.get('/admin/users'),
          API.get('/products?limit=100'),
          API.get('/orders'),
          API.get('/categories'),
          API.get('/brands'),
          API.get('/admin/seller-requests'),
          API.get('/admin/pending-products'),
        ]);

      setStats(statsRes.data.data);
      setUsersList(usersRes.data.data || []);
      setProducts(prodRes.data.data?.products || []);
      setOrders(orderRes.data.data || []);
      setCategories(catRes.data.data || []);
      setBrands(brandRes.data.data || []);
      setSellerRequests(sellerReqRes.data.data || []);
      setPendingProducts(pendingProdRes.data.data || []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSellerDecision = async (requestId, status) => {
    try {
      await API.put(`/admin/seller-requests/${requestId}`, { status });
      alert(`Seller application marked as ${status}!`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update seller request');
    }
  };

  const handleProductApproval = async (productId, status) => {
    try {
      await API.put(`/admin/products/${productId}/approve`, { status });
      alert(`Product ${status === 'approved' ? 'APPROVED and live on marketplace' : 'REJECTED'}!`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update product approval status');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}/status`, { orderStatus: newStatus });
      alert(`Order status updated to ${newStatus}`);
      setOrders(orders.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to force cancel this order?')) return;
    try {
      await API.put(`/admin/orders/${orderId}/cancel`);
      alert('Order force-cancelled successfully by Admin!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel order');
    }
  };

  const handleToggleUserStatus = async (userId, currentActive) => {
    const action = currentActive === false ? 'reactivate' : 'suspend';
    if (!window.confirm(`Are you sure you want to ${action} this user account?`)) return;
    try {
      await API.put(`/admin/users/${userId}/toggle-status`);
      alert(`User account ${action === 'suspend' ? 'SUSPENDED' : 'ACTIVATED'} successfully!`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await API.post('/products', {
        ...newProduct,
        price: Number(newProduct.price),
        discountPrice: newProduct.discountPrice ? Number(newProduct.discountPrice) : 0,
        stock: Number(newProduct.stock),
      });
      alert('Product created and published live by Admin!');
      setShowProductModal(false);
      setNewProduct({ name: '', description: '', price: '', discountPrice: '', category: '', brand: '', stock: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create product');
    }
  };

  if (loading) {
    return <div className="h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E3DC] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
            <Shield className="w-3.5 h-3.5" />
            <span>Governance & Oversight</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">Platform Administration</h1>
          <p className="text-xs text-[#57534E]">
            Manage seller applications, product moderation, user accounts, and order fulfillment.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowProductModal(true)}
          className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Marketplace Product</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E6E3DC] gap-6 text-xs sm:text-sm font-medium overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'overview' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'orders' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('sellerRequests')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'sellerRequests' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Store className="w-4 h-4" /> Seller Applications ({sellerRequests.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('productApprovals')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'productApprovals' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Clock className="w-4 h-4" /> Review Queue ({pendingProducts.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap flex items-center gap-1.5 ${
            activeTab === 'users' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          <Users className="w-4 h-4" /> Users ({usersList.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === 'products' ? 'border-[#C2410C] text-[#C2410C] font-semibold' : 'border-transparent text-[#57534E] hover:text-[#18181B]'
          }`}
        >
          Catalog ({products.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E3DC]">
          <div className="p-5 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Sales Revenue</span>
              <DollarSign className="w-4 h-4 text-[#15803D]" />
            </div>
            <div className="text-2xl font-bold text-[#18181B] tabular-nums">${stats?.totalSales?.toFixed(2) || '698.99'}</div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Total Orders</span>
              <ShoppingBag className="w-4 h-4 text-[#C2410C]" />
            </div>
            <div className="text-2xl font-bold text-[#18181B] tabular-nums">{stats?.totalOrders || orders.length || 1}</div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Live Products</span>
              <Package className="w-4 h-4 text-[#18181B]" />
            </div>
            <div className="text-2xl font-bold text-[#18181B] tabular-nums">{stats?.totalProducts || products.length || 2}</div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Users</span>
              <Users className="w-4 h-4 text-[#57534E]" />
            </div>
            <div className="text-2xl font-bold text-[#18181B] tabular-nums">{usersList.length || 4}</div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="flex justify-between items-center text-[#57534E] text-xs font-medium uppercase tracking-wider">
              <span>Pending Review</span>
              <Clock className="w-4 h-4 text-[#B45309]" />
            </div>
            <div className="text-2xl font-bold text-[#B45309] tabular-nums">{sellerRequests.length + pendingProducts.length}</div>
          </div>
        </div>
      )}

      {/* TAB 2: ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E3DC]">
            <h2 className="text-sm font-semibold text-[#18181B]">Platform Orders Oversight ({orders.length})</h2>
            <p className="text-xs text-[#78716C] mt-0.5">Order fulfillment stages and administrative cancellation</p>
          </div>

          <div className="overflow-x-auto">
            {orders.length === 0 ? (
              <div className="p-12 text-center text-xs text-[#78716C]">No orders placed yet.</div>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Tracking Code</th>
                    <th className="p-3.5 font-semibold">Customer</th>
                    <th className="p-3.5 font-semibold">Total Paid</th>
                    <th className="p-3.5 font-semibold">Payment</th>
                    <th className="p-3.5 font-semibold">Fulfillment</th>
                    <th className="p-3.5 font-semibold">Stage Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {orders.map((ord) => (
                    <tr key={ord._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-mono-code font-semibold text-[#C2410C]">
                        {ord.trackingNumber}
                      </td>
                      <td className="p-3.5">
                        <div className="font-semibold text-[#18181B]">{ord.user?.name || 'Customer'}</div>
                        <div className="text-[11px] text-[#78716C]">{ord.user?.email}</div>
                      </td>
                      <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${ord.totalPrice?.toFixed(2) || '349.99'}</td>
                      <td className="p-3.5">
                        <span className={`font-medium ${ord.isPaid ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
                          {ord.isPaid ? 'Paid' : ord.paymentMethod || 'Pending'}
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
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Order status for ${ord.trackingNumber}`}
                            value={ord.orderStatus}
                            onChange={(e) => handleUpdateOrderStatus(ord._id, e.target.value)}
                            className="bg-white border border-[#D6D3CD] text-xs text-[#18181B] rounded px-2 py-1 focus:border-[#C2410C] focus:outline-none"
                          >
                            <option value="Processing">1. Processing</option>
                            <option value="Dispatched">2. Dispatched</option>
                            <option value="In Transit">3. In Transit</option>
                            <option value="Delivered">4. Delivered</option>
                            <option value="Cancelled">5. Cancelled</option>
                          </select>
                          {ord.orderStatus !== 'Cancelled' && !ord.isDelivered && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(ord._id)}
                              className="px-2.5 py-1 bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white border border-[#FECACA] text-[11px] rounded font-semibold whitespace-nowrap transition-colors"
                              title="Force Cancel Order"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SELLER REQUESTS */}
      {activeTab === 'sellerRequests' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E3DC]">
            <h2 className="text-sm font-semibold text-[#18181B]">Merchant Onboarding Applications</h2>
            <p className="text-xs text-[#78716C] mt-0.5">Review store applications before granting selling privileges</p>
          </div>

          <div className="overflow-x-auto">
            {sellerRequests.length === 0 ? (
              <p className="text-xs text-[#78716C] text-center py-8">No seller onboarding applications at this time.</p>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Store Name</th>
                    <th className="p-3.5 font-semibold">Applicant</th>
                    <th className="p-3.5 font-semibold">Category</th>
                    <th className="p-3.5 font-semibold">Status</th>
                    <th className="p-3.5 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {sellerRequests.map((req) => (
                    <tr key={req._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-semibold text-[#18181B]">{req.storeName}</td>
                      <td className="p-3.5">{req.user?.name} ({req.user?.email})</td>
                      <td className="p-3.5">{req.businessCategory}</td>
                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                          req.status === 'approved'
                            ? 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                            : req.status === 'rejected'
                            ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                            : 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]'
                        }`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right space-x-2">
                        {req.status === 'pending' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSellerDecision(req._id, 'approved')}
                              className="px-3 py-1 bg-[#15803D] hover:bg-[#166534] text-white rounded font-semibold"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSellerDecision(req._id, 'rejected')}
                              className="px-3 py-1 bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white border border-[#FECACA] rounded font-semibold transition-colors"
                            >
                              Reject
                            </button>
                          </>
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

      {/* TAB 4: PENDING PRODUCTS */}
      {activeTab === 'productApprovals' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E6E3DC]">
            <h2 className="text-sm font-semibold text-[#18181B]">Pending Seller Products Moderation Queue</h2>
          </div>

          <div className="overflow-x-auto">
            {pendingProducts.length === 0 ? (
              <p className="text-xs text-[#78716C] text-center py-8">No products currently awaiting approval.</p>
            ) : (
              <table className="w-full text-left text-xs text-[#57534E]">
                <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                  <tr>
                    <th className="p-3.5 font-semibold">Product Title</th>
                    <th className="p-3.5 font-semibold">Seller</th>
                    <th className="p-3.5 font-semibold">Category</th>
                    <th className="p-3.5 font-semibold">Price</th>
                    <th className="p-3.5 font-semibold text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E3DC]">
                  {pendingProducts.map((prod) => (
                    <tr key={prod._id} className="hover:bg-[#F8F7F4]">
                      <td className="p-3.5 font-semibold text-[#18181B]">{prod.name}</td>
                      <td className="p-3.5">{prod.seller?.name || 'Seller'}</td>
                      <td className="p-3.5">{prod.category?.name || 'Category'}</td>
                      <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${prod.price}</td>
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleProductApproval(prod._id, 'approved')}
                          className="px-3 py-1 bg-[#15803D] hover:bg-[#166534] text-white rounded font-semibold"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleProductApproval(prod._id, 'rejected')}
                          className="px-3 py-1 bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white border border-[#FECACA] rounded font-semibold transition-colors"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: USERS */}
      {activeTab === 'users' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#57534E]">
              <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                <tr>
                  <th className="p-3.5 font-semibold">User Name</th>
                  <th className="p-3.5 font-semibold">Email Address</th>
                  <th className="p-3.5 font-semibold">Role</th>
                  <th className="p-3.5 font-semibold">Account Status</th>
                  <th className="p-3.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E3DC]">
                {usersList.map((u) => (
                  <tr key={u._id} className="hover:bg-[#F8F7F4]">
                    <td className="p-3.5 font-semibold text-[#18181B]">{u.name}</td>
                    <td className="p-3.5 font-mono-code text-[11px]">{u.email}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold uppercase bg-[#F1EFEA] text-[#18181B] border border-[#E6E3DC]">
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase border ${
                        u.isActive === false
                          ? 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                          : 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]'
                      }`}>
                        {u.isActive === false ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleUserStatus(u._id, u.isActive !== false)}
                          className={`px-3 py-1 text-xs rounded font-semibold transition-colors ${
                            u.isActive === false
                              ? 'bg-[#15803D] hover:bg-[#166534] text-white'
                              : 'bg-[#FEF2F2] hover:bg-[#B91C1C] text-[#B91C1C] hover:text-white border border-[#FECACA]'
                          }`}
                        >
                          {u.isActive === false ? 'Reactivate' : 'Suspend User'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 6: PRODUCTS CATALOG */}
      {activeTab === 'products' && (
        <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#57534E]">
              <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                <tr>
                  <th className="p-3.5 font-semibold">Product Name</th>
                  <th className="p-3.5 font-semibold">Category</th>
                  <th className="p-3.5 font-semibold">Price</th>
                  <th className="p-3.5 font-semibold">Stock</th>
                  <th className="p-3.5 font-semibold">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E3DC]">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-[#F8F7F4]">
                    <td className="p-3.5 font-semibold text-[#18181B]">{prod.name}</td>
                    <td className="p-3.5">{prod.category?.name || 'Electronics'}</td>
                    <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${prod.price}</td>
                    <td className="p-3.5 font-mono-code">{prod.stock} units</td>
                    <td className="p-3.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#18181B] tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#B45309] fill-[#B45309]" />
                        <span>{prod.rating?.toFixed(1) || '4.8'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-[#18181B]/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E6E3DC] max-w-md w-full p-6 rounded-lg space-y-4 shadow-lg">
            <h2 className="text-base font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
              Add New Product (Instant Publish)
            </h2>
            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block font-medium text-[#57534E] mb-1">Description</label>
                <textarea
                  required
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Price ($)</label>
                  <input
                    type="number"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  />
                </div>

                <div>
                  <label className="block font-medium text-[#57534E] mb-1">Stock Count</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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

              <div className="flex justify-end gap-3 pt-3 border-t border-[#E6E3DC]">
                <button
                  type="button"
                  onClick={() => setShowProductModal(false)}
                  className="btn-secondary px-4 py-2 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-5 py-2 text-xs">
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
