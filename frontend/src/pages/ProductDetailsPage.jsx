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
  Lock,
  Tag,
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
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          marginBottom: 14,
          flexWrap: 'wrap',
        }}
      >
        <Link to="/" style={{ fontWeight: 600 }}>
          Home
        </Link>
        <ChevronRight size={13} />
        <Link
          to={`/?category=${encodeURIComponent(product.category)}`}
          style={{ fontWeight: 600 }}
        >
          {product.category}
        </Link>
        <ChevronRight size={13} />
        <span style={{ color: 'var(--text)' }}>{product.name}</span>
      </div>

      {/* Amazon-Style 3-Column Layout */}
      <div className="pdp-layout">
        {/* Column 1: Showcase Image */}
        <div
          className="card"
          style={{
            position: 'relative',
            padding: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#fff',
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{
              width: '100%',
              maxHeight: 430,
              objectFit: 'cover',
              borderRadius: 8,
            }}
          />
          {discountPct > 0 && (
            <span className="discount-badge" style={{ top: 24, left: 24 }}>
              {discountPct}% OFF
            </span>
          )}
          <button
            className="wishlist-float-btn"
            style={{ top: 24, right: 24 }}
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

        {/* Column 2: Product Specs & Offers */}
        <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="product-brand" style={{ fontSize: '0.78rem' }}>
              Brand: {product.brand || 'NareshPrajapati Originals'}
            </span>
            <span className="np-assured">
              <ShieldCheck size={12} /> NP Assured
            </span>
          </div>

          <h1 style={{ fontSize: '1.55rem', fontWeight: 700, lineHeight: 1.25 }}>
            {product.name}
          </h1>

          <div className="rating-row" style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-light)' }}>
            <span className="rating-pill" style={{ fontSize: '0.8rem' }}>
              {rating}
              <Star size={11} fill="#fff" strokeWidth={0} />
            </span>
            <span className="rating-count">
              {reviews} ratings &amp; verified reviews
            </span>
          </div>

          <div>
            <div className="price-row">
              {discountPct > 0 && (
                <span style={{ color: 'var(--danger)', fontSize: '1.35rem', fontWeight: 500 }}>
                  -{discountPct}%
                </span>
              )}
              <span style={{ fontSize: '1.85rem', fontWeight: 800 }}>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
            </div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              M.R.P.: <span style={{ textDecoration: 'line-through' }}>₹{Number(mrp).toLocaleString('en-IN')}</span>
              {' '}&bull; Inclusive of all taxes
            </div>
          </div>

          {/* Bank / Available Offers Box */}
          <div
            style={{
              background: '#f8fafc',
              border: '1px solid var(--border-light)',
              borderRadius: 8,
              padding: 12,
              display: 'flex',
              flexDirection: 'column',
              gap: 7,
              fontSize: '0.82rem',
            }}
          >
            <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag size={14} color="#cc0c39" />
              Available Offers
            </div>
            <div>
              <strong>Bank Offer:</strong> Instant test-mode checkout discount via Razorpay UPI &amp; Cards.
            </div>
            <div>
              <strong>Partner Offer:</strong> Free Express Delivery on all NareshPrajapati Assured orders.
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 800, marginBottom: 6 }}>
              About this item
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.65, fontSize: '0.9rem' }}>
              {product.description}
            </p>
          </div>
        </div>

        {/* Column 3: Amazon-Style Right Buy Box */}
        <div className="card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontSize: '1.45rem', fontWeight: 800 }}>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </div>

          <div style={{ fontSize: '0.84rem', lineHeight: 1.45 }}>
            <span style={{ color: '#007185', fontWeight: 700 }}>FREE delivery</span>{' '}
            <strong>Tomorrow</strong> on orders dispatched by NareshPrajapati.
          </div>

          <div
            style={{
              fontSize: '0.98rem',
              fontWeight: 700,
              color: product.stock > 0 ? 'var(--success)' : 'var(--danger)',
            }}
          >
            {product.stock > 0 ? `In Stock (${product.stock} units left)` : 'Out of Stock'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Quantity:</span>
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
          </div>

          <button
            className="btn btn-amz-yellow"
            style={{ width: '100%', padding: '11px 16px' }}
            disabled={product.stock < 1}
            onClick={() => addToCart(product._id, quantity)}
          >
            <ShoppingCart size={17} />
            Add to Cart
          </button>

          <button
            className="btn btn-amz-buy"
            style={{ width: '100%', padding: '11px 16px' }}
            disabled={product.stock < 1}
            onClick={handleBuyNow}
          >
            <Zap size={17} />
            Buy Now
          </button>

          <button
            className="btn btn-secondary btn-sm"
            style={{ width: '100%' }}
            onClick={() => toggleWishlist(product._id)}
          >
            <Heart
              size={15}
              fill={wishlisted ? '#ef4444' : 'none'}
              color={wishlisted ? '#ef4444' : '#334155'}
            />
            {wishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
          </button>

          <div
            style={{
              paddingTop: 10,
              borderTop: '1px solid var(--border-light)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Lock size={14} color="#007600" />
              Secure Razorpay transaction
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={14} color="#2874f0" />
              Dispatched by NareshPrajapati
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <RefreshCw size={14} color="#2874f0" />
              7-day replacement guarantee
            </div>
            <div>
              Sold by: <strong style={{ color: 'var(--text)' }}>{product.seller?.name || 'Verified Seller'}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
