import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useAuth } from '../../context/AuthContext';
import { Star, ShoppingBag, Heart, ShieldCheck, Truck, ArrowLeft } from 'lucide-react';

const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/products/${id}`);
        setProduct(data.data.product);
        setReviews(data.data.reviews || []);
      } catch (err) {
        console.error('Error fetching product details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    try {
      await API.post(`/products/${id}/reviews`, { rating, comment });
      alert('Review submitted successfully!');
      window.location.reload();
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    }
  };

  if (loading) {
    return <div className="h-96 bg-white border border-[#E6E3DC] rounded-lg animate-pulse" />;
  }

  if (!product) {
    return (
      <div className="text-center py-20 space-y-3">
        <p className="text-[#57534E]">Product not found.</p>
        <Link to="/products" className="btn-secondary inline-flex items-center gap-2 text-xs">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
        </Link>
      </div>
    );
  }

  const isLiked = isInWishlist(product._id);
  const price = product.discountPrice > 0 ? product.discountPrice : product.price;

  return (
    <div className="space-y-12">
      <div>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#18181B] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Catalog</span>
        </Link>
      </div>

      {/* Top Product Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        
        {/* Image Frame */}
        <div className="md:col-span-6 bg-white border border-[#E6E3DC] rounded-lg p-3 aspect-square flex items-center justify-center overflow-hidden">
          <img
            src={product.images?.[0]?.url || 'https://via.placeholder.com/600'}
            alt={product.name}
            className="w-full h-full object-cover rounded"
          />
        </div>

        {/* Product Details */}
        <div className="md:col-span-6 space-y-6">
          <div className="space-y-3 border-b border-[#E6E3DC] pb-6">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              <span>
                {product.category?.name}
                {product.brand?.name ? ` · ${product.brand.name}` : ''}
              </span>
              <button
                type="button"
                onClick={() => toggleWishlist(product._id)}
                aria-label={isLiked ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`p-2 rounded border border-[#E6E3DC] bg-white transition-colors ${
                  isLiked ? 'text-[#C2410C]' : 'text-[#57534E] hover:text-[#18181B]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#18181B] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-3 text-xs text-[#57534E]">
              <div className="flex items-center gap-1 text-[#18181B] font-semibold tabular-nums">
                <Star className="w-4 h-4 text-[#B45309] fill-[#B45309]" />
                <span>{product.rating?.toFixed(1) || '0.0'}</span>
              </div>
              <span>·</span>
              <span>{product.numReviews || 0} Customer Reviews</span>
            </div>

            <div className="pt-2 flex items-baseline gap-3 tabular-nums">
              <span className="text-3xl font-bold text-[#18181B]">${price}</span>
              {product.discountPrice > 0 && (
                <span className="text-base text-[#78716C] line-through">${product.price}</span>
              )}
            </div>
          </div>

          <p className="text-sm text-[#57534E] leading-relaxed">{product.description}</p>

          <div className="text-xs font-medium">
            <span className="text-[#78716C]">Availability: </span>
            {product.stock > 0 ? (
              <span className="text-[#15803D] font-semibold">In Stock ({product.stock} units available)</span>
            ) : (
              <span className="text-[#B91C1C] font-semibold">Out of Stock</span>
            )}
          </div>

          {/* Purchase Actions */}
          <div className="pt-4 border-t border-[#E6E3DC] space-y-4">
            {user?.role === 'delivery' ? (
              <div className="p-4 bg-[#FFFBEB] border border-[#FDE68A] rounded-md text-[#92400E] text-xs flex items-start gap-3">
                <Truck className="w-5 h-5 shrink-0 text-[#B45309] mt-0.5" />
                <div>
                  <div className="font-semibold text-[#18181B]">Delivery Partner Account (Fulfillment Mode)</div>
                  <p className="mt-0.5 text-[#78350F]">
                    Your account is registered for courier logistics and doorstep OTP verification. Sign in with a customer account to place orders.
                  </p>
                </div>
              </div>
            ) : user?._id && (
              (typeof product.seller === 'object' && product.seller?._id === user._id) ||
              product.seller === user._id ||
              (user.storeName && product.seller?.storeName === user.storeName)
            ) ? (
              <div className="p-4 bg-[#F0FDF4] border border-[#BBF7D0] rounded-md text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="font-semibold text-[#15803D] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Your Store Product Listing
                  </div>
                  <p className="text-[#57534E]">
                    Sellers cannot purchase products from their own store. Manage stock in your merchant dashboard.
                  </p>
                </div>
                <Link
                  to="/seller/dashboard"
                  className="btn-primary py-2 px-3.5 text-xs whitespace-nowrap text-center"
                >
                  Manage in Dashboard
                </Link>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="product-qty" className="text-xs font-medium text-[#57534E]">Qty</label>
                  <select
                    id="product-qty"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="bg-white border border-[#D6D3CD] text-sm text-[#18181B] rounded-md px-3 py-2.5 focus:outline-none focus:border-[#C2410C]"
                  >
                    {[...Array(Math.min(product.stock, 10)).keys()].map((x) => (
                      <option key={x + 1} value={x + 1}>
                        {x + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => addToCart(product._id, quantity)}
                  disabled={product.stock <= 0}
                  className="flex-1 btn-primary py-3 flex items-center justify-center gap-2 text-sm"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Shopping Cart</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Reviews Section */}
      <section className="border-t border-[#E6E3DC] pt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-medium text-[#18181B] mb-4">Customer Reviews</h2>
          <form onSubmit={handleReviewSubmit} className="bg-white border border-[#E6E3DC] rounded-lg p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#18181B]">Write a Review</h3>
            
            {reviewError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs rounded">
                {reviewError}
              </div>
            )}

            <div>
              <label htmlFor="review-rating" className="block text-xs font-medium text-[#57534E] mb-1">Rating</label>
              <select
                id="review-rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] text-sm text-[#18181B] rounded-md px-3 py-2 focus:outline-none focus:border-[#C2410C]"
              >
                <option value="5">5 — Excellent</option>
                <option value="4">4 — Good</option>
                <option value="3">3 — Average</option>
                <option value="2">2 — Poor</option>
                <option value="1">1 — Very Poor</option>
              </select>
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-medium text-[#57534E] mb-1">Comment</label>
              <textarea
                id="review-comment"
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="w-full bg-[#F8F7F4] border border-[#D6D3CD] text-sm text-[#18181B] rounded-md p-3 focus:outline-none focus:bg-white focus:border-[#C2410C]"
              />
            </div>

            <button type="submit" className="btn-primary text-xs py-2.5 px-4">
              Submit Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="bg-white border border-[#E6E3DC] rounded-lg divide-y divide-[#E6E3DC]">
            {reviews.length === 0 ? (
              <p className="p-8 text-sm text-[#78716C] text-center">No customer reviews yet for this product.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#18181B]">{rev.name}</span>
                    <div className="flex items-center gap-1 text-[#18181B] font-semibold tabular-nums">
                      <Star className="w-3.5 h-3.5 text-[#B45309] fill-[#B45309]" />
                      <span>{rev.rating}</span>
                    </div>
                  </div>
                  <p className="text-sm text-[#57534E] leading-relaxed">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

    </div>
  );
};

export default ProductDetails;
