import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import ProductCard from '../../components/product/ProductCard';
import { Heart } from 'lucide-react';

const Wishlist = () => {
  const { wishlist, loading } = useWishlist();
  const products = wishlist?.products || [];

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between border-b border-[#E6E3DC] pb-4">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">Saved Wishlist</h1>
          <p className="text-sm text-[#57534E] mt-1">Products saved for later review or purchase</p>
        </div>
        <span className="text-xs font-mono-code text-[#78716C]">{products.length} items</span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-80 bg-white border border-[#E6E3DC] rounded-md animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white border border-[#E6E3DC] p-12 text-center rounded-lg space-y-3">
          <Heart className="w-8 h-8 text-[#78716C] mx-auto" />
          <p className="text-[#18181B] font-medium text-base">Your wishlist is currently empty.</p>
          <p className="text-xs text-[#78716C]">Save items using the heart icon on any product in the catalog.</p>
          <div className="pt-2">
            <Link to="/products" className="btn-secondary text-xs inline-block">
              Browse Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
