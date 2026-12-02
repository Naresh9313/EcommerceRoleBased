import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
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
  ShieldCheck,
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
  { label: 'Top Offers', value: 'All', icon: Tag },
  { label: 'Electronics', value: 'Electronics', icon: Laptop },
  { label: 'Fashion', value: 'Fashion', icon: Shirt },
  { label: 'Watches & Bags', value: 'Accessories', icon: Watch },
  { label: 'Home & Living', value: 'Home & Living', icon: Coffee },
  { label: 'Sports', value: 'Sports', icon: Dumbbell },
  { label: 'Beauty', value: 'Beauty', icon: Sparkles },
  { label: 'Books', value: 'Books', icon: BookOpen },
];

const HERO_SLIDES = [
  {
    eyebrow: 'NareshPrajapati Great Festival Sale',
    title: 'Blockbuster Deals on Electronics & Audio — Up to 40% Off',
    subtitle:
      'Shop top-rated wireless headphones, smartwatches, and mechanical keyboards with FREE Express Delivery.',
    bg: 'linear-gradient(115deg, #0f172a 0%, #1e3a8a 52%, #0284c7 100%)',
    ctaText: 'Shop Electronics Deals',
    category: 'Electronics',
  },
  {
    eyebrow: 'Flipkart-Style Big Savings Days',
    title: 'Trending Sneakers, Watches & Lifestyle Picks',
    subtitle:
      'Upgrade your wardrobe from verified NareshPrajapati sellers with instant Razorpay checkout.',
    bg: 'linear-gradient(115deg, #1e1b4b 0%, #4f46e5 55%, #ec4899 100%)',
    ctaText: 'Explore Fashion',
    category: 'Fashion',
  },
  {
    eyebrow: 'NareshPrajapati Seller Central',
    title: 'Sell to Shoppers Across India in Minutes',
    subtitle:
      'Register as a Sales Person, upload product photos directly to Cloudinary, and manage your orders live.',
    bg: 'linear-gradient(115deg, #064e3b 0%, #047857 55%, #0d9488 100%)',
    ctaText: 'Browse All Products',
    category: 'All',
  },
];

const HomePage = () => {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useStore();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState('newest');

  const [secondsLeft, setSecondsLeft] = useState(4 * 3600 + 23 * 60 + 45);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    const dealTimer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 4 * 3600));
    }, 1000);
    return () => clearInterval(dealTimer);
  }, []);

  const formatCountdown = (totalSec) => {
    const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return `${hrs}h : ${mins}m : ${secs}s`;
  };

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await api.get('/products/categories');
      const merged = Array.from(
        new Set(['All', ...DEFAULT_CATEGORIES.slice(1), ...(data.categories || [])])
      );
      setCategories(merged);
    } catch (error) {
      // Fallback to default categories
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
    fetchCategories();
  }, [fetchCategories]);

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

  const dealProducts = products.slice(0, 5);
  const canAddProduct =
    user?.role === 'admin' || user?.role === 'salesperson';
  const currentSlide = HERO_SLIDES[slideIdx];
  const isDefaultBrowse =
    !keyword && category === 'All' && !minPrice && !maxPrice;

  return (
    <div>
      {/* 1. Flipkart-Style Visual Category Strip */}
      <section className="fk-category-strip">
        {CATEGORY_TILES.map((tile) => {
          const IconComponent = tile.icon;
          const active = category === tile.value;
          return (
            <button
              key={tile.label}
              type="button"
              className={`fk-cat-tile ${active ? 'active' : ''}`}
              onClick={() => updateParam('category', tile.value)}
            >
              <div className="fk-cat-icon-circle">
                <IconComponent size={23} />
              </div>
              <span className="fk-cat-label">{tile.label}</span>
            </button>
          );
        })}
      </section>

      {/* 2. Amazon-Style Hero Carousel + Overlapping 4-Card Showcase */}
      {isDefaultBrowse && (
        <section className="hero-section-wrap">
          <div className="hero-carousel" style={{ background: currentSlide.bg }}>
            <div className="hero-slide">
              <div>
                <span className="hero-eyebrow">
                  <Zap size={13} />
                  {currentSlide.eyebrow}
                </span>
                <h1>{currentSlide.title}</h1>
                <p>{currentSlide.subtitle}</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-amz-yellow"
                    onClick={() => updateParam('category', currentSlide.category)}
                  >
                    {currentSlide.ctaText}
                  </button>
                  {canAddProduct && (
                    <Link
                      to="/products/new"
                      className="btn"
                      style={{
                        background: 'rgba(255,255,255,0.16)',
                        color: '#fff',
                        border: '1px solid rgba(255,255,255,0.35)',
                        borderRadius: 999,
                      }}
                    >
                      <PlusCircle size={16} />
                      List New Product
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="hero-nav-btn prev"
              aria-label="Previous banner"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
            >
              <ChevronLeft size={24} />
            </button>
            <button
              type="button"
              className="hero-nav-btn next"
              aria-label="Next banner"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
            >
              <ChevronRight size={24} />
            </button>
          </div>

          <div className="amz-quad-grid">
            <div className="amz-quad-card">
              <h3>Up to 40% off | Electronics &amp; Tech</h3>
              <div className="amz-mini-2x2">
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Electronics')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=75"
                    alt="Headphones"
                  />
                  <span>Studio Headphones</span>
                </div>
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Electronics')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=400&q=75"
                    alt="Smartwatch"
                  />
                  <span>AMOLED Smartwatches</span>
                </div>
              </div>
              <button
                type="button"
                className="amz-card-link"
                style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => updateParam('category', 'Electronics')}
              >
                See all electronics deals
              </button>
            </div>

            <div className="amz-quad-card">
              <h3>Trending Styles | Fashion &amp; Watches</h3>
              <div className="amz-mini-2x2">
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Fashion')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=75"
                    alt="Sneakers"
                  />
                  <span>Running Sneakers</span>
                </div>
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Accessories')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=75"
                    alt="Watches"
                  />
                  <span>Classic Watches</span>
                </div>
              </div>
              <button
                type="button"
                className="amz-card-link"
                style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => updateParam('category', 'Fashion')}
              >
                Explore fashion store
              </button>
            </div>

            <div className="amz-quad-card">
              <h3>Best of Home, Sports &amp; Beauty</h3>
              <div className="amz-mini-2x2">
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Home & Living')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=400&q=75"
                    alt="Coffee"
                  />
                  <span>Home &amp; Coffee</span>
                </div>
                <div
                  className="amz-mini-tile"
                  onClick={() => updateParam('category', 'Beauty')}
                >
                  <img
                    src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=400&q=75"
                    alt="Beauty"
                  />
                  <span>Skincare Essentials</span>
                </div>
              </div>
              <button
                type="button"
                className="amz-card-link"
                style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                onClick={() => updateParam('category', 'Home & Living')}
              >
                Shop everyday essentials
              </button>
            </div>

            <div className="amz-quad-card">
              {isAuthenticated ? (
                <>
                  <h3>Welcome back, {user.name.split(' ')[0]}!</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Signed in as <strong>{user.role.toUpperCase()}</strong> on
                    NareshPrajapati.in. Jump straight to your workspace:
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <Link to="/orders" className="btn btn-amz-yellow btn-sm">
                      View Your Orders
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin/dashboard" className="btn btn-primary btn-sm">
                        Open Admin Panel
                      </Link>
                    )}
                    {user.role === 'salesperson' && (
                      <Link to="/seller/dashboard" className="btn btn-primary btn-sm">
                        Open Seller Hub
                      </Link>
                    )}
                    {user.role === 'user' && (
                      <Link to="/cart" className="btn btn-secondary btn-sm">
                        Go to Shopping Cart
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h3>Sign in for the best experience</h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Unlock Wishlist, persistent Cart, Order Tracking, and
                    Razorpay Checkout.
                  </p>
                  <Link to="/login" className="btn btn-amz-yellow">
                    Sign in securely
                  </Link>
                  <Link to="/register" className="amz-card-link">
                    New customer? Create an account
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 3. Flipkart-Style Deals of the Day Strip */}
      {isDefaultBrowse && dealProducts.length > 0 && (
        <section className="fk-deals-box">
          <div className="fk-deals-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                Deals of the Day
              </h2>
              <span className="deal-timer-pill">
                <Clock size={14} />
                Ends in {formatCountdown(secondsLeft)}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => applyPricePreset('', '3500')}
            >
              View All Deals
            </button>
          </div>

          <div className="fk-deals-scroller">
            {dealProducts.map((p) => {
              const mrp = p.originalPrice || Math.round(p.price * 1.2);
              const off = Math.max(10, Math.round(((mrp - p.price) / mrp) * 100));
              return (
                <Link
                  key={p._id}
                  to={`/products/${p._id}`}
                  className="fk-deal-mini"
                >
                  <img src={p.image} alt={p.name} loading="lazy" />
                  <span style={{ fontWeight: 700, fontSize: '0.84rem', lineHeight: 1.3 }}>
                    {p.name.length > 36 ? `${p.name.slice(0, 36)}...` : p.name}
                  </span>
                  <span style={{ color: 'var(--fk-green)', fontWeight: 800, fontSize: '0.82rem' }}>
                    Min. {off}% Off
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    From ₹{Number(p.price).toLocaleString('en-IN')}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Flipkart/Amazon Left Sidebar + Dense Product Grid */}
      <div className="catalog-layout">
        <aside className="card filter-sidebar">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 10,
              borderBottom: '1px solid var(--border-light)',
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
                color: 'var(--fk-blue)',
                fontSize: '0.78rem',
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
            <div className="filter-section-title">Customer Ratings</div>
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
            <div className="filter-section-title">Price</div>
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
                Over ₹3,500
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input
                type="number"
                min="0"
                className="form-input"
                placeholder="Min ₹"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                min="0"
                className="form-input"
                placeholder="Max ₹"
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
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            Exclude Out of Stock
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
          <div className="fk-sort-bar">
            <div style={{ fontSize: '0.88rem' }}>
              Showing <strong>{displayedProducts.length}</strong> results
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

            <div className="fk-sort-tabs">
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>
                Sort By
              </span>
              <button
                type="button"
                className={`fk-sort-tab ${sort === 'newest' ? 'active' : ''}`}
                onClick={() => setSort('newest')}
              >
                Newest First
              </button>
              <button
                type="button"
                className={`fk-sort-tab ${sort === 'price_asc' ? 'active' : ''}`}
                onClick={() => setSort('price_asc')}
              >
                Price -- Low to High
              </button>
              <button
                type="button"
                className={`fk-sort-tab ${sort === 'price_desc' ? 'active' : ''}`}
                onClick={() => setSort('price_desc')}
              >
                Price -- High to Low
              </button>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading NareshPrajapati.in catalog..." />
          ) : displayedProducts.length === 0 ? (
            <div className="card empty-state">
              <h3>No matching products found</h3>
              <p>
                Try clearing some filters or searching with a different keyword.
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
      </div>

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

            <div className="two-col-layout" style={{ gridTemplateColumns: '1fr 1.2fr' }}>
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.name}
                style={{
                  width: '100%',
                  height: 280,
                  objectFit: 'cover',
                  borderRadius: 8,
                  border: '1px solid var(--border-light)',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="product-brand">
                    {quickViewProduct.brand || quickViewProduct.category}
                  </span>
                  <span className="np-assured">
                    <ShieldCheck size={11} /> NP Assured
                  </span>
                </div>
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
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  {quickViewProduct.description}
                </p>

                <div style={{ display: 'flex', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-amz-yellow"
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
                    className="btn btn-amz-buy"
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
                  className="amz-card-link"
                  style={{ marginTop: 4 }}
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
