import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  Zap,
  Star,
  ShieldCheck,
  Truck,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useStore } from '../context/StoreContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch (error) {
        toast.error('Product not found.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <LoadingSpinner text="Loading product details..." />;
  if (!product) return null;

  const wishlisted = isInWishlist(product._id);
  const mrp =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : Math.round(product.price * 1.2);
  const discountPct = Math.round(((mrp - product.price) / mrp) * 100);
  const rating = product.rating ? Number(product.rating).toFixed(1) : '4.5';
  const reviews = product.numReviews ?? 24;

  const handleBuyNow = async () => {
    const ok = await addToCart(product._id, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: '0.84rem',
          color: 'var(--text-muted)',
          marginBottom: 16,
          flexWrap: 'wrap',
        }}
      >
        <Link to="/" style={{ fontWeight: 600 }}>
          Home
        </Link>
        <ChevronRight size={14} />
        <Link
          to={`/?category=${encodeURIComponent(product.category)}`}
          style={{ fontWeight: 600 }}
        >
          {product.category}
        </Link>
        <ChevronRight size={14} />
        <span style={{ color: 'var(--text)' }}>{product.name}</span>
      </div>

      <div
        className="card two-col-layout"
        style={{ padding: 28, alignItems: 'start', gridTemplateColumns: '1fr 1.15fr' }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 12,
            overflow: 'hidden',
            background: '#f8fafc',
            border: '1px solid var(--border)',
            maxHeight: 460,
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', maxHeight: 460, objectFit: 'cover' }}
          />
          {discountPct > 0 && (
            <span className="discount-badge" style={{ fontSize: '0.82rem' }}>
              {discountPct}% OFF
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="product-brand" style={{ fontSize: '0.78rem' }}>
              {product.brand || 'NareshPrajapati Originals'}
            </span>
            <span
              className={`status-badge ${
                product.stock > 0 ? 'in-stock' : 'out-of-stock'
              }`}
            >
              {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
            </span>
          </div>

          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, lineHeight: 1.25 }}>
            {product.name}
          </h1>

          <div className="rating-row">
            <span className="rating-pill" style={{ fontSize: '0.82rem', padding: '3px 9px' }}>
              {rating}
              <Star size={12} fill="#fff" strokeWidth={0} />
            </span>
            <span className="rating-count">
              {reviews} verified ratings &amp; reviews
            </span>
          </div>

          <div
            style={{
              padding: '14px 16px',
              background: 'var(--surface-alt)',
              borderRadius: 10,
              border: '1px solid var(--border)',
            }}
          >
            <div className="price-row">
              <span style={{ fontSize: '1.9rem', fontWeight: 800 }}>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
              <span className="product-mrp" style={{ fontSize: '1rem' }}>
                ₹{Number(mrp).toLocaleString('en-IN')}
              </span>
              {discountPct > 0 && (
                <span className="product-off-text" style={{ fontSize: '0.96rem' }}>
                  Save ₹{(mrp - product.price).toLocaleString('en-IN')} ({discountPct}% off)
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--success)', fontWeight: 600, marginTop: 4 }}>
              Inclusive of all taxes &bull; Free Express Shipping
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 6 }}>
              About this item
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, fontSize: '0.94rem' }}>
              {product.description}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 10,
              padding: '12px 0',
              borderTop: '1px solid var(--border)',
              borderBottom: '1px solid var(--border)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={16} color="#2563eb" />
              Free Delivery
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <RefreshCw size={16} color="#2563eb" />
              7-Day Replacement
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="#16a34a" />
              Razorpay Verified
            </div>
          </div>

          <div style={{ fontSize: '0.86rem' }}>
            Sold &amp; Fulfilled by:{' '}
            <strong>{product.seller?.name || 'NareshPrajapati Verified Seller'}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <div className="qty-control">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 1, q + 1))
                }
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary"
              style={{ flex: 1, minWidth: 150 }}
              disabled={product.stock < 1}
              onClick={() => addToCart(product._id, quantity)}
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>

            <button
              className="btn btn-accent"
              style={{ flex: 1, minWidth: 150 }}
              disabled={product.stock < 1}
              onClick={handleBuyNow}
            >
              <Zap size={18} />
              Buy Now
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => toggleWishlist(product._id)}
              title="Toggle Wishlist"
            >
              <Heart
                size={18}
                fill={wishlisted ? '#ef4444' : 'none'}
                color={wishlisted ? '#ef4444' : '#334155'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
