import React, { useEffect, useState } from 'react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Store, Plus, Clock, CheckCircle2, XCircle, Package, ArrowRight } from 'lucide-react';

const SellerPortal = () => {
  const { user } = useAuth();
  const [sellerStatus, setSellerStatus] = useState(null);
  const [myProducts, setMyProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  // Application Form
  const [formData, setFormData] = useState({
    storeName: '',
    businessCategory: 'Consumer Electronics',
    storeDescription: '',
    contactPhone: '',
    businessAddress: '',
  });

  // New Product Submission Modal
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    brand: '',
    stock: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statusRes, prodRes, catRes, brandRes] = await Promise.all([
        API.get('/sellers/status'),
        API.get('/sellers/my-products'),
        API.get('/categories'),
        API.get('/brands'),
      ]);
      setSellerStatus(statusRes.data.data);
      setMyProducts(prodRes.data.data || []);
      setCategories(catRes.data.data || []);
      setBrands(brandRes.data.data || []);
    } catch (err) {
      console.error('Seller portal error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchData();
    else setLoading(false);
  }, [user]);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/sellers/apply', formData);
      alert(data.message || 'Application submitted successfully!');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit application');
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/sellers/products', newProduct);
      alert('Product submitted to Admin approval queue!');
      setShowProductModal(false);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit product');
    }
  };

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4 bg-white border border-[#E6E3DC] rounded-lg mt-8">
        <Store className="w-10 h-10 text-[#C2410C] mx-auto" />
        <h1 className="font-display text-2xl font-medium text-[#18181B]">Merchant & Seller Portal</h1>
        <p className="text-sm text-[#57534E]">Sign in to submit your merchant application and manage store listings.</p>
      </div>
    );
  }

  if (loading) {
    return <div className="h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  const isApprovedSeller = user.role === 'seller' || user.role === 'admin' || sellerStatus?.status === 'approved';
  const isPending = sellerStatus?.status === 'pending';

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E3DC] pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D]">
            <Store className="w-3.5 h-3.5" />
            <span>Merchant Onboarding & Listings</span>
          </div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">Seller Portal</h1>
          <p className="text-sm text-[#57534E]">
            {isApprovedSeller
              ? 'Manage your storefront, inventory, and product approval submissions.'
              : 'Apply to sell on BharatKart through verified regional outlet fulfillment.'}
          </p>
        </div>

        {isApprovedSeller && (
          <button
            type="button"
            onClick={() => setShowProductModal(true)}
            className="btn-primary text-xs py-2.5 px-4 inline-flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Submit Product for Approval</span>
          </button>
        )}
      </div>

      {/* Pending Application Banner */}
      {isPending && (
        <div className="p-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] space-y-1.5">
          <div className="flex items-center gap-2 text-[#B45309] font-semibold text-sm">
            <Clock className="w-4 h-4" /> Seller Application Under Admin Review
          </div>
          <p className="text-xs text-[#78350F]">
            Your application for <span className="font-semibold text-[#18181B]">{sellerStatus.storeName}</span> has been submitted to the Administrator. Once approved, you can list products on BharatKart.
          </p>
        </div>
      )}

      {/* Onboarding Form */}
      {!isApprovedSeller && !isPending && (
        <div className="bg-white border border-[#E6E3DC] max-w-2xl mx-auto p-6 sm:p-8 rounded-lg space-y-6">
          <div className="space-y-1.5 border-b border-[#E6E3DC] pb-4">
            <h2 className="font-display text-2xl font-medium text-[#18181B]">Apply to Become a Merchant</h2>
            <p className="text-xs text-[#57534E]">Provide your store details. Platform administration will review and activate your seller account.</p>
          </div>

          <form onSubmit={handleApply} className="space-y-4 text-xs">
            <div>
              <label className="block text-[#57534E] font-medium mb-1">Store / Business Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Apex Global Tech"
                value={formData.storeName}
                onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
            </div>

            <div>
              <label className="block text-[#57534E] font-medium mb-1">Business Category</label>
              <select
                value={formData.businessCategory}
                onChange={(e) => setFormData({ ...formData, businessCategory: e.target.value })}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              >
                <option value="Consumer Electronics">Consumer Electronics</option>
                <option value="Fashion & Apparel">Fashion & Apparel</option>
                <option value="Home & Living">Home & Living</option>
                <option value="Lifestyle & Accessories">Lifestyle & Accessories</option>
              </select>
            </div>

            <div>
              <label className="block text-[#57534E] font-medium mb-1">Store Description</label>
              <textarea
                required
                rows={3}
                placeholder="Describe the products your outlet distributes..."
                value={formData.storeDescription}
                onChange={(e) => setFormData({ ...formData, storeDescription: e.target.value })}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[#57534E] font-medium mb-1">Contact Phone</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 00000"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] font-mono-code focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>

              <div>
                <label className="block text-[#57534E] font-medium mb-1">Registered Business Address</label>
                <input
                  type="text"
                  required
                  placeholder="Street, Locality, City, State, PIN"
                  value={formData.businessAddress}
                  onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
                  className="w-full bg-[#F8F7F4] border border-[#D6D3CD] rounded-md p-2.5 text-[#18181B] focus:outline-none focus:bg-white focus:border-[#C2410C]"
                />
              </div>
            </div>

            <button type="submit" className="w-full btn-primary py-3 flex items-center justify-center gap-2 text-sm">
              <span>Submit Merchant Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Approved Seller Catalog */}
      {isApprovedSeller && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E6E3DC] rounded-lg grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E6E3DC]">
            <div className="p-5 space-y-1">
              <div className="text-xs text-[#78716C] uppercase tracking-wider font-medium">Products Submitted</div>
              <div className="text-2xl font-bold text-[#18181B] tabular-nums">{myProducts.length}</div>
            </div>
            <div className="p-5 space-y-1">
              <div className="text-xs text-[#78716C] uppercase tracking-wider font-medium">Approved & Live</div>
              <div className="text-2xl font-bold text-[#15803D] tabular-nums">
                {myProducts.filter((p) => p.isApproved).length}
              </div>
            </div>
            <div className="p-5 space-y-1">
              <div className="text-xs text-[#78716C] uppercase tracking-wider font-medium">Pending Approval</div>
              <div className="text-2xl font-bold text-[#B45309] tabular-nums">
                {myProducts.filter((p) => p.approvalStatus === 'pending').length}
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6E3DC]">
              <h2 className="text-sm font-semibold text-[#18181B]">My Product Catalog & Review Status</h2>
            </div>

            <div className="overflow-x-auto">
              {myProducts.length === 0 ? (
                <div className="p-12 text-center text-xs text-[#78716C] space-y-3">
                  <Package className="w-8 h-8 text-[#A8A29E] mx-auto" />
                  <p>You have not submitted any products yet.</p>
                  <button
                    type="button"
                    onClick={() => setShowProductModal(true)}
                    className="btn-primary text-xs py-2 px-4 inline-flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" /> Add First Product
                  </button>
                </div>
              ) : (
                <table className="w-full text-left text-xs text-[#57534E]">
                  <thead className="text-[#57534E] uppercase bg-[#F1EFEA] border-b border-[#E6E3DC]">
                    <tr>
                      <th className="p-3.5 font-semibold">Product Name</th>
                      <th className="p-3.5 font-semibold">Category</th>
                      <th className="p-3.5 font-semibold">Price</th>
                      <th className="p-3.5 font-semibold">Stock</th>
                      <th className="p-3.5 font-semibold">Review Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E3DC]">
                    {myProducts.map((prod) => (
                      <tr key={prod._id} className="hover:bg-[#F8F7F4]">
                        <td className="p-3.5 font-semibold text-[#18181B]">{prod.name}</td>
                        <td className="p-3.5">{prod.category?.name || 'Category'}</td>
                        <td className="p-3.5 font-semibold text-[#18181B] tabular-nums">${prod.price}</td>
                        <td className="p-3.5 font-mono-code">{prod.stock} units</td>
                        <td className="p-3.5">
                          {prod.isApproved ? (
                            <span className="inline-flex items-center gap-1 text-[#15803D] font-semibold bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0] text-[11px]">
                              <CheckCircle2 className="w-3 h-3" /> Approved
                            </span>
                          ) : prod.approvalStatus === 'rejected' ? (
                            <span className="inline-flex items-center gap-1 text-[#B91C1C] font-semibold bg-[#FEF2F2] px-2 py-0.5 rounded border border-[#FECACA] text-[11px]">
                              <XCircle className="w-3 h-3" /> Rejected
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#B45309] font-semibold bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A] text-[11px]">
                              <Clock className="w-3 h-3" /> Pending Review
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
        </div>
      )}

      {/* Product Upload Modal */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 bg-[#18181B]/60 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="bg-white border border-[#E6E3DC] max-w-md w-full p-6 rounded-lg space-y-4 shadow-lg">
            <h2 className="text-base font-semibold text-[#18181B] border-b border-[#E6E3DC] pb-3">
              Submit Product for Admin Review
            </h2>
            <form onSubmit={handleProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-[#57534E] mb-1">Product Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wireless Bluetooth Speaker"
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
                  placeholder="Detailed product features..."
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
                  <label className="block font-medium text-[#57534E] mb-1">Stock Units</label>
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
                  Submit to Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SellerPortal;
