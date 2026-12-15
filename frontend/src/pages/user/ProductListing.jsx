import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../services/api';
import ProductCard from '../../components/product/ProductCard';
import { Filter, SlidersHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const keyword = searchParams.get('keyword') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedBrand = searchParams.get('brand') || '';
  const selectedSort = searchParams.get('sort') || 'newest';

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const [catRes, brandRes] = await Promise.all([
          API.get('/categories'),
          API.get('/brands'),
        ]);
        setCategories(catRes.data.data || []);
        setBrands(brandRes.data.data || []);
      } catch (err) {
        console.error('Metadata error:', err);
      }
    };
    fetchMetadata();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        let query = `/products?page=${page}&sort=${selectedSort}`;
        if (keyword) query += `&keyword=${encodeURIComponent(keyword)}`;
        if (selectedCategory) query += `&category=${selectedCategory}`;
        if (selectedBrand) query += `&brand=${selectedBrand}`;

        const { data } = await API.get(query);
        setProducts(data.data.products || []);
        setTotalPages(data.data.pages || 1);
      } catch (err) {
        console.error('Products fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [page, keyword, selectedCategory, selectedBrand, selectedSort]);

  const handleCategoryChange = (catId) => {
    if (catId) {
      searchParams.set('category', catId);
    } else {
      searchParams.delete('category');
    }
    searchParams.set('page', '1');
    setSearchParams(searchParams);
    setPage(1);
  };

  const handleBrandChange = (brandId) => {
    if (brandId) {
      searchParams.set('brand', brandId);
    } else {
      searchParams.delete('brand');
    }
    searchParams.set('page', '1');
    setSearchParams(searchParams);
    setPage(1);
  };

  const handleSortChange = (sortVal) => {
    searchParams.set('sort', sortVal);
    setSearchParams(searchParams);
  };

  return (
    <div className="space-y-8">
      
      {/* Catalog Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E3DC] pb-5">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#18181B]">
            {keyword ? `Results for "${keyword}"` : 'Product Catalog'}
          </h1>
          <p className="text-sm text-[#57534E] mt-1">
            Filter by department, brand, or price across verified regional listings
          </p>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2.5">
          <SlidersHorizontal className="w-4 h-4 text-[#78716C]" />
          <label htmlFor="catalog-sort" className="sr-only">Sort products</label>
          <select
            id="catalog-sort"
            value={selectedSort}
            onChange={(e) => handleSortChange(e.target.value)}
            className="bg-white border border-[#D6D3CD] text-sm text-[#18181B] rounded-md px-3.5 py-2 focus:outline-none focus:border-[#C2410C]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Flat Filter Rail */}
        <aside className="lg:col-span-3 space-y-6 lg:border-r lg:border-[#E6E3DC] lg:pr-6">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] flex items-center gap-2 mb-3">
              <Filter className="w-3.5 h-3.5 text-[#C2410C]" />
              <span>Categories</span>
            </h2>
            <div className="space-y-1 border-t border-[#E6E3DC] pt-2">
              <button
                type="button"
                onClick={() => handleCategoryChange('')}
                className={`w-full text-left text-sm py-1.5 px-2.5 rounded transition-colors ${
                  !selectedCategory
                    ? 'bg-[#FFF7ED] text-[#C2410C] font-semibold'
                    : 'text-[#57534E] hover:text-[#18181B] hover:bg-[#F1EFEA]'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat._id}
                  onClick={() => handleCategoryChange(cat._id)}
                  className={`w-full text-left text-sm py-1.5 px-2.5 rounded transition-colors ${
                    selectedCategory === cat._id
                      ? 'bg-[#FFF7ED] text-[#C2410C] font-semibold'
                      : 'text-[#57534E] hover:text-[#18181B] hover:bg-[#F1EFEA]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {brands.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#18181B] mb-3">
                Brands
              </h2>
              <div className="space-y-1 border-t border-[#E6E3DC] pt-2">
                <button
                  type="button"
                  onClick={() => handleBrandChange('')}
                  className={`w-full text-left text-sm py-1.5 px-2.5 rounded transition-colors ${
                    !selectedBrand
                      ? 'bg-[#FFF7ED] text-[#C2410C] font-semibold'
                      : 'text-[#57534E] hover:text-[#18181B] hover:bg-[#F1EFEA]'
                  }`}
                >
                  All Brands
                </button>
                {brands.map((brand) => (
                  <button
                    type="button"
                    key={brand._id}
                    onClick={() => handleBrandChange(brand._id)}
                    className={`w-full text-left text-sm py-1.5 px-2.5 rounded transition-colors ${
                      selectedBrand === brand._id
                        ? 'bg-[#FFF7ED] text-[#C2410C] font-semibold'
                        : 'text-[#57534E] hover:text-[#18181B] hover:bg-[#F1EFEA]'
                    }`}
                  >
                    {brand.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 bg-white border border-[#E6E3DC] rounded-md animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white border border-[#E6E3DC] p-12 text-center rounded-lg space-y-2">
              <p className="text-[#18181B] font-medium text-base">No products match your criteria.</p>
              <p className="text-xs text-[#78716C]">Try clearing active category or search filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-10 pt-6 border-t border-[#E6E3DC]">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    aria-label="Previous page"
                    className="p-2 rounded-md bg-white border border-[#D6D3CD] text-[#18181B] hover:bg-[#F1EFEA] disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-medium text-[#57534E] tabular-nums">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    aria-label="Next page"
                    className="p-2 rounded-md bg-white border border-[#D6D3CD] text-[#18181B] hover:bg-[#F1EFEA] disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default ProductListing;
