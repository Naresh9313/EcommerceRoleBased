import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, PlusCircle } from 'lucide-react';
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
  'Books',
  'Sports',
  'Beauty',
  'Other',
];

const HomePage = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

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
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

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
    setKeyword('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  const canAddProduct =
    user?.role === 'admin' || user?.role === 'salesperson';

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1>Discover Curated Gear & Everyday Essentials</h1>
          <p>
            Role-based e-commerce marketplace with real-time search, wishlist,
            cart management, Cloudinary media uploads, and verified Razorpay
            checkout.
          </p>
        </div>
        {canAddProduct && (
          <Link
            to="/products/new"
            className="btn"
            style={{ background: '#fff', color: '#4f46e5' }}
          >
            <PlusCircle size={18} />
            Add New Product
          </Link>
        )}
      </section>

      <section className="card filter-bar">
        <div className="form-group">
          <label className="form-label">Search Products</label>
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 11,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#64748b',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 34 }}
              placeholder="Search by keyword, title, or description..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Min Price (₹)</label>
          <input
            type="number"
            min="0"
            className="form-input"
            placeholder="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Max Price (₹)</label>
          <input
            type="number"
            min="0"
            className="form-input"
            placeholder="50000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Sort By</label>
          <select
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={resetFilters}
          title="Reset all filters"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </section>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <h2
          style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <SlidersHorizontal size={18} />
          Products ({products.length})
        </h2>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading products..." />
      ) : products.length === 0 ? (
        <div className="card empty-state">
          <h3>No matching products found</h3>
          <p>Try adjusting your keyword, category, or price range filters.</p>
          <button className="btn btn-primary" onClick={resetFilters}>
            Clear Filters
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
  );
};

export default HomePage;
