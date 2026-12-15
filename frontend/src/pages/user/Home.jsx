import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import { ArrowRight, ShieldCheck, Truck, RefreshCw, CreditCard, MapPin, KeyRound } from 'lucide-react';

const REGIONAL_HUBS = [
  { region: 'Telangana & Andhra Pradesh', hub: 'Hyderabad Hub', pincode: '501301' },
  { region: 'Karnataka', hub: 'Bengaluru Hub', pincode: '560038' },
  { region: 'Maharashtra & Goa', hub: 'Mumbai Hub', pincode: '400069' },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          API.get('/products?limit=8'),
          API.get('/categories'),
        ]);
        setFeaturedProducts(prodRes.data.data.products || []);
        setCategories(catRes.data.data || []);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-16">
      
      {/* Editorial Asymmetric Hero */}
      <section className="border-b border-[#E6E3DC] pb-12 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              <MapPin className="w-3.5 h-3.5" />
              <span>Regional Indian Marketplace & Dispatch</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tight text-[#18181B] leading-[1.1]">
              Direct from regional outlets, verified at your doorstep.
            </h1>

            <p className="text-[#57534E] text-base sm:text-lg leading-relaxed max-w-xl">
              Orders are automatically routed to the nearest state warehouse, packed at the outlet, and handed over only after a 6-digit customer OTP verification.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/products" className="btn-primary inline-flex items-center gap-2 text-sm">
                <span>Browse Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/track-order" className="btn-secondary inline-flex items-center gap-2 text-sm">
                <span>Track Shipment</span>
              </Link>
            </div>
          </div>

          {/* Grounded Purpose-Built Fulfillment Ledger Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E6E3DC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 bg-[#F1EFEA] border-b border-[#E6E3DC] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
                Active Fulfillment Hubs
              </span>
              <span className="text-xs text-[#15803D] font-medium flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" /> OTP Handover
              </span>
            </div>

            <div className="divide-y divide-[#E6E3DC]">
              {REGIONAL_HUBS.map((item) => (
                <div key={item.hub} className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-[#18181B]">{item.hub}</div>
                    <div className="text-[#57534E] mt-0.5">{item.region}</div>
                  </div>
                  <span className="font-mono-code text-[#57534E] bg-[#F8F7F4] px-2 py-1 rounded border border-[#E6E3DC]">
                    PIN {item.pincode}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#F8F7F4] border-t border-[#E6E3DC] text-xs text-[#57534E] flex items-center justify-between">
              <span>Pay via Razorpay or Cash on Delivery</span>
              <Link to="/seller-portal" className="font-semibold text-[#C2410C] hover:underline">
                Merchant Portal
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Hairline-Divided Operational Strip (Breaks repetitive card grids) */}
      <section className="bg-white border border-[#E6E3DC] rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E6E3DC]">
        <div className="p-5 flex items-start gap-3.5">
          <Truck className="w-5 h-5 text-[#C2410C] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Regional Dispatch</h3>
            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">Matched to the closest state merchant hub for faster transit.</p>
          </div>
        </div>

        <div className="p-5 flex items-start gap-3.5">
          <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Doorstep 6-Digit OTP</h3>
            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">Couriers verify your private handover code before completion.</p>
          </div>
        </div>

        <div className="p-5 flex items-start gap-3.5">
          <CreditCard className="w-5 h-5 text-[#18181B] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Razorpay & COD</h3>
            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">Pay online via cards/netbanking or cash upon doorstep arrival.</p>
          </div>
        </div>

        <div className="p-5 flex items-start gap-3.5">
          <RefreshCw className="w-5 h-5 text-[#57534E] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-[#18181B]">Indian Address Book</h3>
            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">Supports house number, locality, mandal/tehsil, district, and PIN.</p>
          </div>
        </div>
      </section>

      {/* Browse by Category Strip */}
      {categories.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6E3DC] pb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#57534E]">
              Browse Departments
            </h2>
            <Link to="/products" className="text-xs font-semibold text-[#C2410C] hover:underline">
              All Departments
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="px-3.5 py-2 bg-white border border-[#E6E3DC] rounded text-xs font-medium text-[#18181B] hover:border-[#C2410C] hover:text-[#C2410C] transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Catalog */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#E6E3DC] pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#18181B]">
              Catalog Selection
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              Verified listings from active regional merchant outlets
            </p>
          </div>
          <Link to="/products" className="text-sm font-semibold text-[#C2410C] hover:underline inline-flex items-center gap-1 shrink-0">
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-white border border-[#E6E3DC] rounded-md animate-pulse" />
            ))}
          </div>
        ) : featuredProducts.length === 0 ? (
          <div className="bg-white border border-[#E6E3DC] rounded-lg p-12 text-center text-sm text-[#57534E]">
            No products are currently published in the catalog.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

    </div>
  );
};

export default Home;
