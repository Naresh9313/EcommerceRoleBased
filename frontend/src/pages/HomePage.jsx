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
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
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

const FEATURED_BRANDS = [
  { name: 'AudioNova', tag: 'Up to 40% Off', category: 'Electronics', code: 'AN', bg: '#eff6ff', color: '#1d4ed8' },
  { name: 'AeroStride', tag: 'New Sneakers Drop', category: 'Fashion', code: 'AS', bg: '#fdf2f8', color: '#be185d' },
  { name: 'ChronoLux', tag: 'Premium Watches', category: 'Accessories', code: 'CL', bg: '#fff9e6', color: '#b45309' },
  { name: 'Botanica Pure', tag: 'Clean Skincare', category: 'Beauty', code: 'BP', bg: '#edf9ef', color: '#0c831f' },
];

const HomePage = () => {
  const { user } = useAuth();
  const { addToCart } = useStore();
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
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');
  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 22 * 60 + 15);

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
        api.get('/products', { params: { limit: 24 } }),
      ]);
      const merged = Array.from(
        new Set(['All', ...DEFAULT_CATEGORIES.slice(1), ...(catRes.data.categories || [])])
      );
      setCategories(merged);
      setAllCatalog(allRes.data.products || []);
    } catch (error) {
      // Fallback gracefully
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (keyword.trim()) params.keyword = keyword.trim();
      if (category && category !== 'All') params.category = category;
      if (minPrice !== '') params.minPrice = minPrice;
      if (maxPrice !== '') params.maxPrice = maxPrice;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
    } catch (error) {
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
    setMinRating(0);
    setInStockOnly(false);
    setSort('newest');
  };

  const displayedProducts = products.filter((p) => {
    const ratingVal = p.rating ?? 4.5;
    if (minRating > 0 && ratingVal < minRating) return false;
    if (inStockOnly && p.stock < 1) return false;
    return true;
  });

  const canAddProduct =
    user?.role === 'admin' || user?.role === 'salesperson';
  const isDefaultBrowse =
    !keyword && category === 'All' && !minPrice && !maxPrice;

  const sourcePool = allCatalog.length > 0 ? allCatalog : products;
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
  const recommendedProducts = [...sourcePool]
    .sort((a, b) => (b.rating || 4.5) - (a.rating || 4.5))
    .slice(0, 5);

  return (
    <div>
      {/* 1. Hero Section (Blinkit Yellow/Green + Shopsy Deals) */}
      {isDefaultBrowse && (
        <>
          <section className="bk-hero-grid">
            <div
              className="bk-hero-banner"
              style={{
                background:
                  'linear-gradient(125deg, #0c831f 0%, #16a34a 52%, #f8cb46 135%)',
                color: '#ffffff',
              }}
            >
              <span className="bk-hero-pill">
                <Zap size={13} fill="#0c831f" color="#0c831f" />
                EXPRESS DISPATCH IN 15 MINS
              </span>
              <h1>Smart Shopping, Fresh Deals &amp; Instant Checkout</h1>
              <p>
                Discover trending Electronics, Fashion, Home &amp; Beauty
                favorites at Shopsy-style value prices with Blinkit-speed
                convenience on NareshPrajapati.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-yellow"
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
                      background: 'rgba(255,255,255,0.18)',
                      color: '#fff',
                      border: '1px solid rgba(255,255,255,0.4)',
                    }}
                  >
                    <PlusCircle size={16} />
                    Add Product
                  </Link>
                )}
              </div>
            </div>

            <div className="bk-hero-side-cards">
              <div
                className="bk-side-promo"
                style={{
                  background: 'linear-gradient(135deg, #fff9e6 0%, #fde68a 100%)',
                  border: '1px solid #fcd34d',
                }}
                onClick={() => updateParam('category', 'Electronics')}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: '#92400e',
                      textTransform: 'uppercase',
                    }}
                  >
                    Tech &amp; Audio Fest
                  </span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '4px 0' }}>
                    Up to 40% Off Gadgets
                  </h3>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0c831f' }}>
                    Shop Electronics &rarr;
                  </span>
                </div>
                <Laptop size={44} color="#b45309" strokeWidth={1.6} />
              </div>

              <div
                className="bk-side-promo"
                style={{
                  background: 'linear-gradient(135deg, #fdf2f8 0%, #fbcfe8 100%)',
                  border: '1px solid #f9a8d4',
                }}
                onClick={() => updateParam('category', 'Fashion')}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      color: '#9d174d',
                      textTransform: 'uppercase',
                    }}
                  >
                    Shopsy Style Drop
                  </span>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '4px 0' }}>
                    Sneakers &amp; Fashion
                  </h3>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#be185d' }}>
                    Explore Styles &rarr;
                  </span>
                </div>
                <Shirt size={44} color="#be185d" strokeWidth={1.6} />
              </div>
            </div>
          </section>

          {/* 2. Promotional Discount Trio Banners */}
          <section className="promo-trio-grid">
            <div
              className="promo-trio-card"
              style={{ background: 'linear-gradient(135deg, #edf9ef, #dcfce7)' }}
              onClick={() => applyPricePreset('', '1500')}
            >
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#0c831f' }}>
                  BUDGET STEALS
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Top Picks Under ₹1,500
                </div>
              </div>
              <Tag size={28} color="#0c831f" />
            </div>

            <div
              className="promo-trio-card"
              style={{ background: 'linear-gradient(135deg, #f5f3ff, #ede9fe)' }}
              onClick={() => updateParam('category', 'Accessories')}
            >
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#7c3aed' }}>
                  ACCESSORY EDIT
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Watches &amp; Travel Backpacks
                </div>
              </div>
              <Watch size={28} color="#7c3aed" />
            </div>

            <div
              className="promo-trio-card"
              style={{ background: 'linear-gradient(135deg, #fffbeb, #fef3c7)' }}
              onClick={() => updateParam('category', 'Beauty')}
            >
              <div>
                <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#b45309' }}>
                  SELF-CARE &amp; HOME
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  Beauty &amp; Living Essentials
                </div>
              </div>
              <Sparkles size={28} color="#d97706" />
            </div>
          </section>
        </>
      )}

      {/* 3. Category Section */}
      <section>
        <div className="section-header-row">
          <h2 className="section-title">Shop by Category</h2>
        </div>
        <div className="bk-category-grid">
          {CATEGORY_TILES.map((tile) => {
            const IconComp = tile.icon;
            const active = category === tile.value;
            return (
              <button
                key={tile.label}
                type="button"
                className={`bk-cat-card ${active ? 'active' : ''}`}
                onClick={() => updateParam('category', tile.value)}
              >
                <div
                  className="bk-cat-icon-box"
                  style={{ background: tile.bg, color: tile.color }}
                >
                  <IconComp size={24} />
                </div>
                <span className="bk-cat-title">{tile.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Flash Deals Section */}
      {isDefaultBrowse && flashDeals.length > 0 && (
        <section className="flash-deals-panel">
          <div className="section-header-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <h2 className="section-title">
                <Flame size={20} color="#f43f5e" />
                Flash Deals
              </h2>
              <span className="deal-timer-pill">
                <Clock size={13} />
                Ends in {formatCountdown(secondsLeft)}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => applyPricePreset('', '3500')}
            >
              Grab All Deals
            </button>
          </div>

          <div className="shelf-grid">
            {flashDeals.map((product) => (
              <ProductCard
                key={`deal-${product._id}`}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Trending & Best-Selling Products */}
      {isDefaultBrowse && trendingProducts.length > 0 && (
        <section style={{ marginBottom: 24 }}>
          <div className="section-header-row">
            <h2 className="section-title">
              <TrendingUp size={20} color="#0c831f" />
              Trending &amp; Best-Selling Products
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Most loved by NareshPrajapati shoppers
            </span>
          </div>

          <div className="shelf-grid">
            {trendingProducts.map((product) => (
              <ProductCard
                key={`trend-${product._id}`}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* 6. Full Catalog with Shopsy Clean Filter Sidebar */}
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
                fontSize: '0.96rem',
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
                color: 'var(--blinkit-green)',
                fontSize: '0.78rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              RESET
            </button>
          </div>

          <div>
            <div className="filter-section-title">Category</div>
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
            Clear All Filters
          </button>
        </aside>

        <div>
          <div className="sort-toolbar">
            <div style={{ fontSize: '0.9rem' }}>
              Explore Catalog &mdash;{' '}
              <strong>{displayedProducts.length}</strong> product(s)
              {category !== 'All' && (
                <>
                  {' '}
                  in <strong>{category}</strong>
                </>
              )}
              {keyword && (
                <>
                  {' '}
                  matching &ldquo;<strong>{keyword}</strong>&rdquo;
                </>
              )}
            </div>

            <div className="sort-tabs">
              <button
                type="button"
                className={`sort-tab-btn ${sort === 'newest' ? 'active' : ''}`}
                onClick={() => setSort('newest')}
              >
                Newest
              </button>
              <button
                type="button"
                className={`sort-tab-btn ${sort === 'price_asc' ? 'active' : ''}`}
                onClick={() => setSort('price_asc')}
              >
                Price: Low to High
              </button>
              <button
                type="button"
                className={`sort-tab-btn ${sort === 'price_desc' ? 'active' : ''}`}
                onClick={() => setSort('price_desc')}
              >
                Price: High to Low
              </button>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading NareshPrajapati products..." />
          ) : displayedProducts.length === 0 ? (
            <div className="card empty-state">
              <h3>No matching products found</h3>
              <p>
                Try adjusting your search keyword, category, or price range
                filters.
              </p>
              <button className="btn btn-primary" onClick={resetFilters}>
                Show All Products
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {displayedProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onDelete={handleDeleteProduct}
                  onQuickView={setQuickViewProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Recommended Products Section */}
      {isDefaultBrowse && recommendedProducts.length > 0 && (
        <section style={{ marginBottom: 26 }}>
          <div className="section-header-row">
            <h2 className="section-title">
              <ThumbsUp size={20} color="#7c3aed" />
              Recommended For You
            </h2>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              Highest rated picks across categories
            </span>
          </div>

          <div className="shelf-grid">
            {recommendedProducts.map((product) => (
              <ProductCard
                key={`rec-${product._id}`}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* 8. Featured Brands & Promotional Offers */}
      {isDefaultBrowse && (
        <section>
          <div className="section-header-row">
            <h2 className="section-title">
              <Award size={20} color="#eab308" />
              Featured Brands &amp; Partner Offers
            </h2>
          </div>

          <div className="brands-grid">
            {FEATURED_BRANDS.map((brand) => (
              <div
                key={brand.name}
                className="brand-showcase-card"
                onClick={() => updateParam('category', brand.category)}
              >
                <div
                  className="brand-monogram"
                  style={{ background: brand.bg, color: brand.color }}
                >
                  {brand.code}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                    {brand.name}
                  </div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--blinkit-green)' }}>
                    {brand.tag}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Shop {brand.category} &rarr;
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
                  borderRadius: 12,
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
                    ({quickViewProduct.numReviews ?? 24} ratings)
                  </span>
                </div>
                <div>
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
                      await addToCart(quickViewProduct._id, 1);
                      setQuickViewProduct(null);
                    }}
                  >
                    <ShoppingCart size={16} />
                    Add to Cart
                  </button>
                  <button
                    type="button"
                    className="btn btn-yellow"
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
                    color: 'var(--blinkit-green)',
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
