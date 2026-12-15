import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { Heart, ShoppingBag, Star, Truck } from 'lucide-react';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();

  const isLiked = isInWishlist(product._id);
  const isDeliveryAgent = user?.role === 'delivery';
  const mainImage = product.images?.[0]?.url || 'https://via.placeholder.com/400';

  return (
    <article className="bg-white border border-[#E6E3DC] rounded-md overflow-hidden flex flex-col group transition-colors hover:border-[#D6D3CD]">
      {/* Image Container */}
      <div className="relative aspect-square bg-[#F1EFEA] overflow-hidden border-b border-[#E6E3DC]">
        <Link to={`/products/${product._id}`} className="block w-full h-full">
          <img
            src={mainImage}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Rectangular Status Tags */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.discountPrice > 0 && (
            <span className="bg-[#C2410C] text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
              Sale
            </span>
          )}
          {product.stock <= 0 && (
            <span className="bg-[#18181B] text-white text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-sm">
              Out of Stock
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        {!isDeliveryAgent && (
          <button
            type="button"
            onClick={() => toggleWishlist(product._id)}
            aria-label={isLiked ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`absolute top-2.5 right-2.5 p-2 rounded bg-white/95 border border-[#E6E3DC] transition-colors ${
              isLiked ? 'text-[#C2410C]' : 'text-[#57534E] hover:text-[#18181B]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-[#78716C] uppercase tracking-wider font-medium">
            <span className="truncate">{product.category?.name || 'Catalog'}</span>
            <div className="flex items-center gap-1 text-[#18181B] font-semibold tabular-nums shrink-0">
              <Star className="w-3 h-3 text-[#B45309] fill-[#B45309]" />
              <span>{product.rating?.toFixed(1) || '0.0'}</span>
            </div>
          </div>

          <Link to={`/products/${product._id}`} className="block">
            <h3 className="text-sm font-semibold text-[#18181B] group-hover:text-[#C2410C] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-[#E6E3DC] flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-base font-bold text-[#18181B]">
              ${product.discountPrice > 0 ? product.discountPrice : product.price}
            </span>
            {product.discountPrice > 0 && (
              <span className="text-xs text-[#78716C] line-through">
                ${product.price}
              </span>
            )}
          </div>

          {isDeliveryAgent ? (
            <span
              title="Delivery Agent Account (Fulfillment Mode)"
              className="px-2 py-1 rounded bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A] text-[11px] font-medium inline-flex items-center gap-1"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Courier</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product._id)}
              disabled={product.stock <= 0}
              aria-label={`Add ${product.name} to cart`}
              className="px-3 py-1.5 rounded bg-[#18181B] hover:bg-[#C2410C] text-white text-xs font-medium disabled:opacity-40 transition-colors inline-flex items-center gap-1.5"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
