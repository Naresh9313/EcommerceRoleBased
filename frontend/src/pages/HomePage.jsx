import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  RotateCcw,
  PlusCircle,
  Sparkles,
  SlidersHorizontal,
  Laptop,
  Shirt,
  Watch,
  Coffee,
  Dumbbell,
  BookOpen,
  Tag,
  Clock,
  Star,
  X,
  ShoppingCart,
  Zap,
  TrendingUp,
  Award,
  Flame,
  ThumbsUp,
  ArrowRight,
  LayoutGrid,
  List,
  ChevronRight,
  History,
  Quote,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import ProductSkeleton from '../components/ProductSkeleton';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const DEFAULT_CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Accessories',
  'Home & Living',
  'Sports',
  'Beauty',
  'Books',
  'Other',
];

const CATEGORY_TILES = [
  { label: 'All Deals', value: 'All', icon: Tag, bg: '#fff9e6', color: '#ca8a04' },
  { label: 'Electronics', value: 'Electronics', icon: Laptop, bg: '#eff6ff', color: '#2563eb' },
  { label: 'Fashion', value: 'Fashion', icon: Shirt, bg: '#fdf2f8', color: '#db2777' },
  { label: 'Accessories', value: 'Accessories', icon: Watch, bg: '#f5f3ff', color: '#7c3aed' },
  { label: 'Home & Living', value: 'Home & Living', icon: Coffee, bg: '#ecfdf5', color: '#0c831f' },
  { label: 'Sports', value: 'Sports', icon: Dumbbell, bg: '#fff7ed', color: '#ea580c' },
  { label: 'Beauty', value: 'Beauty', icon: Sparkles, bg: '#fef2f2', color: '#e11d48' },
  { label: 'Books', value: 'Books', icon: BookOpen, bg: '#f0fdfa', color: '#0d9488' },
];

const COLLECTIONS = [
  {
    title: 'Work From Home Setup',
    sub: 'Keyboards, Headphones & Ergonomics',
    category: 'Electronics',
    badge: 'Curated Edit',
  },
  {
    title: 'Active & Streetwear',
    sub: 'Sneakers, Yoga Mats & Gear',
    category: 'Fashion',
    badge: 'New Season',
  },
  {
    title: 'Everyday Luxury',
    sub: 'Leather Watches, Coffee & Care',
    category: 'Accessories',
    badge: 'Top Rated',
  },
];

const TESTIMONIALS = [
  {
    name: 'Aarav Sharma',
    role: 'Verified Buyer • Mumbai',
    text: 'Super smooth checkout with Razorpay and the product quality matched the photos exactly. Love the clean interface!',
  },
  {
    name: 'Priya Patel',
    role: 'Verified Seller • Ahmedabad',
    text: 'Uploading product images to Cloudinary and tracking my orders from Seller Hub takes seconds. Very well structured.',
  },
  {
    name: 'Rohan Mehta',
    role: 'Verified Buyer • Bengaluru',
    text: 'Filtering by brand, price range, and rating makes finding the right headphones effortless.',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const { addToCart, recentlyViewed, trackRecentlyViewed } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [allCatalog, setAllCatalog] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [visibleCount, setVisibleCount] = useState(8);
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 18 * 60 + 40);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (totalSec) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${hrs}h : ${mins}m : ${secs}s`;
  };

  const fetchCategoriesAndAll = useCallback(async () => {
    try {
      const [catRes, allRes] = await Promise.all([
        api.get('/products/categories'),
        api.get('/products', { params: { limit: 40 } }),
      ]);
      const merged = Array.from(
        new Set(['All', ...DEFAULT_CATEGORIES.slice(1), ...(catRes.data.categories || [])])
      );
      setCategories(merged);
      setAllCatalog(allRes.data.products || []);
    } catch {
      // Fallback gracefully
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sort === 'rating' || sort === 'discount' ? 'newest' : sort };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (category && category !== 'All') params.category = category;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [keyword, category, minPrice, maxPrice, sort]);

  useEffect(() => {
    fetchCategoriesAndAll();
  }, [fetchCategoriesAndAll]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
    setVisibleCount(8);
  };

  const applyPricePreset = (min, max) => {
    setMinPrice(min);
    setMaxPrice(max);
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${productId}`);
      toast.success('Product deleted');
      fetchProducts();
      fetchCategoriesAndAll();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const resetFilters = () => {
    setSearchParams({});
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrand('All');
    setMinRating(0);
    setInStockOnly(false);
    setSort('newest');
    setVisibleCount(8);
  };

  const openQuickView = (product) => {
    trackRecentlyViewed(product);
    setQuickViewProduct(product);
  };

  const sourcePool = allCatalog.length > 0 ? allCatalog : products;
  const availableBrands = Array.from(
    new Set(['All', ...sourcePool.map((p) => p.brand).filter(Boolean)])
  );

  let displayedProducts = products.filter((p) => {
    const ratingVal = p.rating ?? 4.5;
    if (selectedBrand !== 'All' && p.brand !== selectedBrand) return false;
    if (minRating > 0 && ratingVal < minRating) return false;
    if (inStockOnly && p.stock < 1) return false;
    return true;
  });

  if (sort === 'rating') {
    displayedProducts = [...displayedProducts].sort(
      (a, b) => (b.rating ?? 4.5) - (a.rating ?? 4.5)
    );
  } else if (sort === 'discount') {
    displayedProducts = [...displayedProducts].sort((a, b) => {
      const discA = ((a.originalPrice || a.price * 1.2) - a.price) / (a.originalPrice || a.price * 1.2);
      const discB = ((b.originalPrice || b.price * 1.2) - b.price) / (b.originalPrice || b.price * 1.2);
      return discB - discA;
    });
  }

  const paginatedProducts = displayedProducts.slice(0, visibleCount);
  const canAddProduct =
    user?.role === 'admin' || user?.role === 'salesperson';
  const isDefaultBrowse =
    !keyword && category === 'All' && !minPrice && !maxPrice && selectedBrand === 'All';

  const flashDeals = [...sourcePool]
    .sort((a, b) => {
      const discA = ((a.originalPrice || a.price * 1.2) - a.price) / (a.originalPrice || a.price * 1.2);
      const discB = ((b.originalPrice || b.price * 1.2) - b.price) / (b.originalPrice || b.price * 1.2);
      return discB - discA;
    })
    .slice(0, 5);
  const trendingProducts = [...sourcePool]
    .sort((a, b) => (b.numReviews || 0) - (a.numReviews || 0))
    .slice(0, 5);
  const bestSellers = [...sourcePool]
    .filter((p) => (p.numReviews ?? 0) >= 120 || p.stock > 0)
    .slice(0, 5);
  const recommendedProducts = [...sourcePool]
    .sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5))
    .slice(0, 5);

  return (
    <div>
      {/* Breadcrumb when filtering */}
      {!isDefaultBrowse && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
            marginBottom: 14,
          }}
        >
          <button
            type="button"
            onClick={resetFilters}
            style={{
              border: 'none',
              background: 'none',
              color: 'var(--accent)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Home
          </button>
          <ChevronRight size={13} />
          <span style={{ color: 'var(--text)', fontWeight: 600 }}>
            {category !== 'All' ? category : 'Search Results'}
          </span>
        </div>
      )}

      {/* 1. Refined Editorial Hero Banner */}
      {isDefaultBrowse && (
        <section className="hero-editorial">
          <div>
            <span className="hero-kicker">
              <Zap size={13} />
              Next-Gen Shopping Experience
            </span>
            <h1>Curated Essentials. Effortless Speed. Trusted Sellers.</h1>
            <p>
              Explore premium Electronics, Fashion, Watches, and Home Living
              curated on NareshPrajapati — backed by verified sellers and
              secure Razorpay checkout.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-navy"
                onClick={() =>
                  document
                    .getElementById('catalog-section')
                    ?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                Shop Deals Now
                <ArrowRight size={16} />
              </button>
              {canAddProduct && (
                <Link
                  to="/products/new"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.25)',
                  }}
                >
                  <PlusCircle size={16} />
                  Add Product
                </Link>
              )}
            </div>
          </div>

          <div className="hero-spotlight-grid">
            <div
              className="hero-mini-card"
              onClick={() => updateParam('category', 'Electronics')}
            >
              <div style={{ fontSize: '0.72rem', color: '#a5b4fc', fontWeight: 700 }}>
                UP TO 40% OFF
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', margin: '4px 0' }}>
                Electronics &amp; Audio
              </div>
              <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                Headphones, Keyboards &rarr;
              </div>
            </div>

            <div
              className="hero-mini-card"
              onClick={() => updateParam('category', 'Fashion')}
            >
              <div style={{ fontSize: '0.72rem', color: '#6ee7b7', fontWeight: 700 }}>
                NEW ARRIVALS
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', margin: '4px 0' }}>
                Fashion &amp; Footwear
              </div>
              <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                Sneakers, Eyewear &rarr;
              </div>
            </div>

            <div
              className="hero-mini-card"
              onClick={() => updateParam('category', 'Accessories')}
            >
              <div style={{ fontSize: '0.72rem', color: '#fcd34d', fontWeight: 700 }}>
                TOP RATED
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', margin: '4px 0' }}>
                Watches &amp; Travel
              </div>
              <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                Analog &amp; Backpacks &rarr;
              </div>
            </div>

            <div
              className="hero-mini-card"
              onClick={() => applyPricePreset('', '1500')}
            >
              <div style={{ fontSize: '0.72rem', color: '#fda4af', fontWeight: 700 }}>
                SPECIAL OFFERS
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', margin: '4px 0' }}>
                Under ₹1,500
              </div>
              <div style={{ fontSize: '0.76rem', color: '#cbd5e1' }}>
                Everyday Steals &rarr;
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Category Showcase */}
      <section>
        <div className="section-header-row">
          <h2 className="section-title">Shop by Category</h2>
        </div>
        <div className="cat-tiles-grid">
          {CATEGORY_TILES.map((tile) => {
            const IconComp = tile.icon;
            const active = category === tile.value;
            return (
              <button
                key={tile.label}
                type="button"
                className={`cat-tile-btn ${active ? 'active' : ''}`}
                onClick={() => updateParam('category', tile.value)}
              >
                <div
                  className="cat-icon-circle"
                  style={
                    active
                      ? { background: '#0c831f', color: '#ffffff' }
                      : { background: tile.bg, color: tile.color }
                  }
                >
                  <IconComp size={22} />
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>
                  {tile.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Flash Sale with Countdown */}
      {isDefaultBrowse && flashDeals.length > 0 && (
        <section className="flash-sale-box">
          <div className="section-header-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h2 className="section-title">
                <Flame size={20} color="#e11d48" />
                Flash Sale
              </h2>
              <span className="countdown-pill">
                <Clock size={13} />
                Ends in {formatCountdown(secondsLeft)}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSort('discount')}
            >
              View Highest Discounts
            </button>
          </div>

          <div className="shelf-grid">
            {flashDeals.map((product) => (
              <ProductCard
                key={`flash-${product._id}`}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. Trending & Best-Selling Products */}
      {isDefaultBrowse && trendingProducts.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <div className="section-header-row">
            <h2 className="section-title">
              <TrendingUp size={20} color="#4f46e5" />
              Trending &amp; Best-Selling Products
            </h2>
            <span className="section-sub">
              Highest customer demand this week
            </span>
          </div>

          <div className="shelf-grid">
            {(bestSellers.length >= 5 ? bestSellers : trendingProducts).map((product) => (
              <ProductCard
                key={`best-${product._id}`}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Product Collections */}
      {isDefaultBrowse && (
        <section>
          <div className="section-header-row">
            <h2 className="section-title">Curated Collections</h2>
          </div>
          <div className="collections-grid">
            {COLLECTIONS.map((col) => (
              <div
                key={col.title}
                className="collection-card"
                onClick={() => updateParam('category', col.category)}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      color: 'var(--accent)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {col.badge}
                  </span>
                  <div style={{ fontWeight: 800, fontSize: '1.02rem', margin: '3px 0' }}>
                    {col.title}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {col.sub}
                  </div>
                </div>
                <ArrowRight size={20} color="#4f46e5" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Full Product Listing & Sidebar Filters (Grid / List View + Load More) */}
      <section id="catalog-section" className="catalog-layout">
        <aside className="card filter-sidebar">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 10,
              borderBottom: '1px solid var(--border)',
            }}
          >
            <span
              style={{
                fontWeight: 800,
                fontSize: '0.94rem',
                display: 'flex',
                alignItems: 'center',
                gap: 7,
              }}
            >
              <SlidersHorizontal size={16} />
              Filters
            </span>
            <button
              type="button"
              onClick={resetFilters}
              style={{
                border: 'none',
                background: 'transparent',
                color: 'var(--accent)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              CLEAR ALL
            </button>
          </div>

          <div>
            <div className="filter-section-title">Department</div>
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`category-item-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => updateParam('category', cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="filter-section-title">Brand</div>
            <select
              className="form-select"
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
            >
              {availableBrands.map((b) => (
                <option key={b} value={b}>
                  {b === 'All' ? 'All Brands' : b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="filter-section-title">Customer Rating</div>
            <div className="category-list">
              <button
                type="button"
                className={`category-item-btn ${minRating === 4.5 ? 'active' : ''}`}
                onClick={() => setMinRating(minRating === 4.5 ? 0 : 4.5)}
              >
                4.5 ★ &amp; above
              </button>
              <button
                type="button"
                className={`category-item-btn ${minRating === 4 ? 'active' : ''}`}
                onClick={() => setMinRating(minRating === 4 ? 0 : 4)}
              >
                4.0 ★ &amp; above
              </button>
            </div>
          </div>

          <div>
            <div className="filter-section-title">Price Range (₹)</div>
            <div className="category-list" style={{ marginBottom: 8 }}>
              <button
                type="button"
                className={`category-item-btn ${minPrice === '' && maxPrice === '1500' ? 'active' : ''}`}
                onClick={() => applyPricePreset('', '1500')}
              >
                Under ₹1,500
              </button>
              <button
                type="button"
                className={`category-item-btn ${minPrice === '1500' && maxPrice === '3500' ? 'active' : ''}`}
                onClick={() => applyPricePreset('1500', '3500')}
              >
                ₹1,500 – ₹3,500
              </button>
              <button
                type="button"
                className={`category-item-btn ${minPrice === '3500' && maxPrice === '' ? 'active' : ''}`}
                onClick={() => applyPricePreset('3500', '')}
              >
                Above ₹3,500
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input
                type="number"
                min="0"
                className="form-input"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                min="0"
                className="form-input"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In Stock Only
          </label>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={resetFilters}
          >
            <RotateCcw size={14} />
            Reset Filters
          </button>
        </aside>

        <div>
          <div className="sort-toolbar">
            <div style={{ fontSize: '0.88rem' }}>
              Showing <strong>{paginatedProducts.length}</strong> of{' '}
              <strong>{displayedProducts.length}</strong> products
              {category !== 'All' && (
                <>
                  {' '}
                  in <strong>{category}</strong>
                </>
              )}
              {keyword && (
                <>
                  {' '}
                  for &ldquo;<strong>{keyword}</strong>&rdquo;
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <select
                className="form-select"
                style={{ width: 'auto', padding: '6px 10px' }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
                <option value="discount">Biggest Discount</option>
              </select>

              <div className="view-toggle-group">
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid view"
                  aria-label="Grid view"
                >
                  <LayoutGrid size={16} />
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                  onClick={() => setViewMode('list')}
                  title="List view"
                  aria-label="List view"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
          </div>

          {loading ? (
            <ProductSkeleton count={8} />
          ) : displayedProducts.length === 0 ? (
            <div className="card empty-state">
              <h3>No matching products found</h3>
              <p>
                Try clearing filters or searching with a different keyword.
              </p>
              <button className="btn btn-primary" onClick={resetFilters}>
                Show All Products
              </button>
            </div>
          ) : (
            <>
              <div className={viewMode === 'grid' ? 'product-grid' : 'product-list'}>
                {paginatedProducts.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    viewMode={viewMode}
                    onDelete={handleDeleteProduct}
                    onQuickView={openQuickView}
                  />
                ))}
              </div>

              {visibleCount < displayedProducts.length && (
                <div style={{ textAlign: 'center', marginTop: 22 }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setVisibleCount((c) => c + 8)}
                  >
                    Load More Products ({displayedProducts.length - visibleCount}{' '}
                    remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* 7. Recommended Products */}
      {isDefaultBrowse && recommendedProducts.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <div className="section-header-row">
            <h2 className="section-title">
              <ThumbsUp size={19} color="#4f46e5" />
              Recommended For You
            </h2>
            <span className="section-sub">Top-rated picks curated for you</span>
          </div>
          <div className="shelf-grid">
            {recommendedProducts.map((product) => (
              <ProductCard
                key={`rec-${product._id}`}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. Recently Viewed Products */}
      {isDefaultBrowse && recentlyViewed.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <div className="section-header-row">
            <h2 className="section-title">
              <History size={19} color="#0f172a" />
              Recently Viewed
            </h2>
          </div>
          <div className="shelf-grid">
            {recentlyViewed.slice(0, 5).map((product) => (
              <ProductCard
                key={`recent-${product._id}`}
                product={product}
                onQuickView={openQuickView}
              />
            ))}
          </div>
        </section>
      )}

      {/* 9. Brand Showcase */}
      {isDefaultBrowse && availableBrands.length > 1 && (
        <section>
          <div className="section-header-row">
            <h2 className="section-title">
              <Award size={20} color="#d97706" />
              Brand Showcase
            </h2>
          </div>
          <div className="brands-grid">
            {availableBrands.slice(1, 5).map((brandName) => (
              <div
                key={brandName}
                className="brand-card"
                onClick={() => {
                  setSelectedBrand(brandName);
                  document
                    .getElementById('catalog-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: 'var(--accent-soft)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                  }}
                >
                  {brandName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
                    {brandName}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-subtle)' }}>
                    Explore collection &rarr;
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. Customer Testimonials */}
      {isDefaultBrowse && (
        <section>
          <div className="section-header-row">
            <h2 className="section-title">Trusted by Shoppers &amp; Sellers</h2>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="testimonial-card">
                <Quote size={18} color="#4f46e5" />
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                  &ldquo;{t.text}&rdquo;
                </p>
                <div style={{ marginTop: 'auto' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{t.name}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                    {t.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div
          className="modal-backdrop"
          onClick={() => setQuickViewProduct(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              aria-label="Close quick view"
              onClick={() => setQuickViewProduct(null)}
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                border: '1px solid var(--border)',
                background: '#fff',
                borderRadius: '50%',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={17} />
            </button>

            <div
              className="two-col-layout"
              style={{ gridTemplateColumns: '1fr 1.2fr' }}
            >
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                style={{
                  width: '100%',
                  height: 280,
                  objectFit: 'cover',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <span className="product-brand">
                  {quickViewProduct.brand || quickViewProduct.category}
                </span>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                  {quickViewProduct.name}
                </h2>
                <div className="rating-row">
                  <span className="rating-pill">
                    {Number(quickViewProduct.rating || 4.5).toFixed(1)}
                    <Star size={10} fill="#fff" strokeWidth={0} />
                  </span>
                  <span className="rating-count">
                    ({quickViewProduct.numReviews ?? 24} reviews)
                  </span>
                </div>
                <div className="price-row">
                  <span className="product-price" style={{ fontSize: '1.45rem' }}>
                    ₹{Number(quickViewProduct.price).toLocaleString('en-IN')}
                  </span>
                  <span className="product-mrp">
                    ₹
                    {Number(
                      quickViewProduct.originalPrice ||
                        Math.round(quickViewProduct.price * 1.2)
                    ).toLocaleString('en-IN')}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '0.86rem',
                    color: 'var(--text-muted)',
                    lineHeight: 1.55,
                  }}
                >
                  {quickViewProduct.description}
                </p>

                <div
                  style={{
                    display: 'flex',
                    gap: 10,
                    marginTop: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={quickViewProduct.stock < 1}
                    onClick={async () => {
                      await addToCart(quickViewProduct._id, 1, true);
                      setQuickViewProduct(null);
                    }}
                  >
                    <ShoppingCart size={16} />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    className="btn btn-navy"
                    style={{ flex: 1 }}
                    disabled={quickViewProduct.stock < 1}
                    onClick={async () => {
                      const ok = await addToCart(quickViewProduct._id, 1);
                      if (ok) {
                        setQuickViewProduct(null);
                        navigate('/checkout');
                      }
                    }}
                  >
                    <Zap size={16} />
                    Buy Now
                  </button>
                </div>

                <Link
                  to={`/products/${quickViewProduct._id}`}
                  style={{
                    color: 'var(--accent)',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                    marginTop: 4,
                  }}
                >
                  View full product details &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomePage;
