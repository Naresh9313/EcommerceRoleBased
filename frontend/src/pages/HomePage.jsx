import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  PlusCircle,
  Truck,
  ShieldCheck,
  CreditCard,
  RefreshCw,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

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

const HERO_SLIDES = [
  {
    eyebrow: 'NareshPrajapati Flagship Deals',
    title: 'Upgrade Your Tech & Everyday Style — Up to 40% Off',
    subtitle:
      'Shop curated electronics, sneakers, watches, and home essentials with verified sellers and instant Razorpay checkout.',
    bg: 'linear-gradient(125deg, #0f172a 0%, #1d4ed8 55%, #0284c7 100%)',
    ctaText: 'Shop Electronics',
    category: 'Electronics',
  },
  {
    eyebrow: 'New Season Arrivals',
    title: 'Fresh Fashion, Watches & Lifestyle Picks',
    subtitle:
      'Handpicked premium styles from verified NareshPrajapati partner stores with free express shipping above ₹499.',
    bg: 'linear-gradient(125deg, #312e81 0%, #6d28d9 55%, #db2777 100%)',
    ctaText: 'Explore Fashion',
    category: 'Fashion',
  },
  {
    eyebrow: 'Sell on NareshPrajapati',
    title: 'Launch Your Digital Storefront in Minutes',
    subtitle:
      'Register as a Sales Person, upload product photos directly to Cloudinary, and track customer orders in real time.',
    bg: 'linear-gradient(125deg, #064e3b 0%, #059669 55%, #0d9488 100%)',
    ctaText: 'Browse All Products',
    category: 'All',
  },
];

const HomePage = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || 'All';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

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
    }, 200);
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
    setSort('newest');
  };

  const canAddProduct =
    user?.role === 'admin' || user?.role === 'salesperson';
  const currentSlide = HERO_SLIDES[slideIdx];

  return (
    <div>
      {/* Hero Carousel */}
      <section className="hero-carousel" style={{ background: currentSlide.bg }}>
        <div className="hero-slide">
          <div>
            <span className="hero-eyebrow">
              <Sparkles size={13} />
              {currentSlide.eyebrow}
            </span>
            <h1>{currentSlide.title}</h1>
            <p>{currentSlide.subtitle}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-accent"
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
                  }}
                >
                  <PlusCircle size={17} />
                  Add New Product
                </Link>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="hero-nav-btn prev"
          aria-label="Previous slide"
          onClick={() =>
            setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          className="hero-nav-btn next"
          aria-label="Next slide"
          onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
        >
          <ChevronRight size={20} />
        </button>

        <div className="hero-dots">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              className={`hero-dot ${idx === slideIdx ? 'active' : ''}`}
              onClick={() => setSlideIdx(idx)}
            />
          ))}
        </div>
      </section>

      {/* Trust Strip */}
      <section className="trust-strip">
        <div className="trust-item">
          <div className="trust-icon">
            <Truck size={19} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
              Free Express Delivery
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              On orders above ₹499
            </div>
          </div>
        </div>

        <div className="trust-item">
          <div className="trust-icon">
            <ShieldCheck size={19} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
              100% Authentic Brands
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Verified NareshPrajapati sellers
            </div>
          </div>
        </div>

        <div className="trust-item">
          <div className="trust-icon">
            <CreditCard size={19} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
              Secure Razorpay Pay
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              HMAC verified transactions
            </div>
          </div>
        </div>

        <div className="trust-item">
          <div className="trust-icon">
            <RefreshCw size={19} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
              Easy 7-Day Returns
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Hassle-free replacement
            </div>
          </div>
        </div>
      </section>

      {/* Main Catalog Layout: Sidebar Filters + Product Grid */}
      <div className="catalog-layout">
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
                color: 'var(--primary)',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Clear All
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
            <div className="filter-section-title">Quick Price Range</div>
            <div className="category-list">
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
          </div>

          <div>
            <div className="filter-section-title">Custom Price (₹)</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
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

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={resetFilters}
          >
            <RotateCcw size={14} />
            Reset All Filters
          </button>
        </aside>

        <div>
          <div
            className="card"
            style={{
              padding: '12px 16px',
              marginBottom: 18,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ fontSize: '0.9rem' }}>
              Showing <strong>{products.length}</strong> product(s)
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
              <label
                htmlFor="sort-select"
                style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}
              >
                Sort by:
              </label>
              <select
                id="sort-select"
                className="form-select"
                style={{ width: 'auto', padding: '7px 12px' }}
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="newest">Featured &amp; Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading NareshPrajapati catalog..." />
          ) : products.length === 0 ? (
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
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onDelete={handleDeleteProduct}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
