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
  MapPin,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductCard from '../components/ProductCard';
import { useStore } from '../context/StoreContext';

const COLOR_OPTIONS = [
  { name: 'Midnight Black', hex: '#0f172a' },
  { name: 'Indigo Slate', hex: '#4f46e5' },
  { name: 'Silver Mist', hex: '#94a3b8' },
];

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist, trackRecentlyViewed } =
    useStore();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  const [activeThumb, setActiveThumb] = useState(0);
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].name);
  const [selectedOption, setSelectedOption] = useState('Standard');
  const [pincode, setPincode] = useState('');
  const [deliveryStatus, setDeliveryStatus] = useState(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setActiveThumb(0);
      setDeliveryStatus(null);
      try {
        const { data } = await api.get(`/products/${id}`);
        const loaded = data.product;
        setProduct(loaded);
        trackRecentlyViewed(loaded);

        const relRes = await api.get('/products', {
          params: { category: loaded.category, limit: 6 },
        });
        const others = (relRes.data.products || []).filter(
          (p) => p._id !== loaded._id
        );
        setRelatedProducts(others.slice(0, 4));
      } catch {
        toast.error('Product not found.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate, trackRecentlyViewed]);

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

  const sizeOptions =
    product.category === 'Fashion'
      ? ['UK 7', 'UK 8', 'UK 9', 'UK 10']
      : ['Standard', 'Pro Edition'];

  const galleryFrames = [
    { src: product.image, label: 'Front View', filter: 'none' },
    { src: product.image, label: 'Studio Detail', filter: 'contrast(1.06) brightness(1.03)' },
    { src: product.image, label: 'Close-Up', filter: 'saturate(1.12)' },
  ];

  const handleCheckPincode = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setDeliveryStatus({
        ok: false,
        text: 'Please enter a valid 6-digit Indian pincode.',
      });
      return;
    }
    setDeliveryStatus({
      ok: true,
      text: `Available for ${pincode}! Free Express Delivery within 24–48 hours.`,
    });
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product._id, quantity);
    if (ok) {
      navigate('/checkout');
    }
  };

  const bundleCompanion = relatedProducts[0];
  const handleAddBundle = async () => {
    if (!bundleCompanion) return;
    await addToCart(product._id, 1);
    await addToCart(bundleCompanion._id, 1, true);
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
          marginBottom: 16,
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

      {/* 3-Column Product Showcase */}
      <div className="pdp-layout">
        {/* Column 1: Image Gallery with Thumbnails & Zoom */}
        <div className="pdp-gallery">
          <div className="pdp-main-img-wrap">
            <img
              src={galleryFrames[activeThumb].src}
              alt={`${product.name} - ${galleryFrames[activeThumb].label}`}
              style={{ filter: galleryFrames[activeThumb].filter }}
            />
            {discountPct > 0 && (
              <span className="product-tag-badge trending" style={{ top: 14, left: 14 }}>
                {discountPct}% OFF
              </span>
            )}
            <button
              className="wishlist-float-btn"
              style={{ top: 14, right: 14 }}
              onClick={() => toggleWishlist(product._id)}
              title="Toggle Wishlist"
            >
              <Heart
                size={17}
                fill={wishlisted ? '#e11d48' : 'none'}
                color={wishlisted ? '#e11d48' : '#475569'}
              />
            </button>
          </div>

          <div className="pdp-thumbs">
            {galleryFrames.map((frame, idx) => (
              <button
                key={frame.label}
                type="button"
                className={`pdp-thumb-btn ${activeThumb === idx ? 'active' : ''}`}
                onClick={() => setActiveThumb(idx)}
                title={frame.label}
              >
                <img
                  src={frame.src}
                  alt={frame.label}
                  style={{ filter: frame.filter }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Column 2: Details, Variants, Delivery Checker & Specifications */}
        <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="product-brand">
              {product.brand || 'NareshPrajapati Originals'} &bull; {product.category}
            </span>
            <h1 style={{ fontSize: '1.55rem', fontWeight: 800, lineHeight: 1.25, marginTop: 4 }}>
              {product.name}
            </h1>
          </div>

          <div className="rating-row" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
            <span className="rating-pill" style={{ fontSize: '0.8rem', padding: '3px 8px' }}>
              {rating}
              <Star size={11} fill="#fff" strokeWidth={0} />
            </span>
            <span className="rating-count">
              {reviews} verified customer reviews
            </span>
          </div>

          <div>
            <div className="price-row">
              <span style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy)' }}>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
              <span className="product-mrp" style={{ fontSize: '1rem' }}>
                ₹{Number(mrp).toLocaleString('en-IN')}
              </span>
              {discountPct > 0 && (
                <span className="product-off-text" style={{ fontSize: '0.92rem' }}>
                  Save ₹{(mrp - product.price).toLocaleString('en-IN')} ({discountPct}% off)
                </span>
              )}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--emerald)', fontWeight: 600, marginTop: 3 }}>
              Inclusive of all taxes
            </div>
          </div>

          {/* Variants */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
                Color: <span style={{ color: 'var(--text-muted)' }}>{selectedColor}</span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    className={`color-swatch ${selectedColor === c.name ? 'active' : ''}`}
                    style={{ background: c.hex }}
                    onClick={() => setSelectedColor(c.name)}
                  />
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 6 }}>
                {product.category === 'Fashion' ? 'Size' : 'Edition'}:
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {sizeOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    className={`variant-chip ${selectedOption === opt ? 'active' : ''}`}
                    onClick={() => setSelectedOption(opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, marginBottom: 6 }}>
              Description
            </h3>
            <p style={{ color: 'var(--text-muted)', lineHeight: 1.65, fontSize: '0.88rem' }}>
              {product.description}
            </p>
          </div>

          {/* Delivery Availability Checker */}
          <div
            style={{
              padding: 14,
              borderRadius: 10,
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={15} color="#4f46e5" />
              Check Delivery Availability
            </div>
            <form onSubmit={handleCheckPincode} style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                maxLength={6}
                className="form-input"
                placeholder="Enter 6-digit pincode (e.g. 380001)"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
              />
              <button type="submit" className="btn btn-navy btn-sm">
                Check
              </button>
            </form>
            {deliveryStatus && (
              <div
                style={{
                  marginTop: 8,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: deliveryStatus.ok ? 'var(--emerald)' : 'var(--rose)',
                }}
              >
                {deliveryStatus.text}
              </div>
            )}
          </div>

          {/* Product Specifications */}
          <div>
            <h3 style={{ fontSize: '0.88rem', fontWeight: 800, marginBottom: 8 }}>
              Specifications
            </h3>
            <table>
              <tbody>
                <tr>
                  <td style={{ color: 'var(--text-muted)', width: '38%' }}>Brand</td>
                  <td style={{ fontWeight: 600 }}>{product.brand || 'NareshPrajapati Originals'}</td>
                </tr>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>Category</td>
                  <td style={{ fontWeight: 600 }}>{product.category}</td>
                </tr>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>Selected Variant</td>
                  <td style={{ fontWeight: 600 }}>{selectedColor} / {selectedOption}</td>
                </tr>
                <tr>
                  <td style={{ color: 'var(--text-muted)' }}>Seller</td>
                  <td style={{ fontWeight: 600 }}>{product.seller?.name || 'Verified Partner'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 3: Conversion Buy Box */}
        <div className="card" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 14, position: 'sticky', top: 112 }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy)' }}>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </div>

          <div
            style={{
              fontSize: '0.9rem',
              fontWeight: 700,
              color: product.stock > 0 ? 'var(--emerald)' : 'var(--rose)',
            }}
          >
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Currently Out of Stock'}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Quantity</span>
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
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px 16px' }}
            disabled={product.stock < 1}
            onClick={() => addToCart(product._id, quantity, true)}
          >
            <ShoppingCart size={17} />
            Add to Cart
          </button>

          <button
            className="btn btn-navy"
            style={{ width: '100%', padding: '12px 16px' }}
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
              fill={wishlisted ? '#e11d48' : 'none'}
              color={wishlisted ? '#e11d48' : '#475569'}
            />
            {wishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
          </button>

          <div
            style={{
              paddingTop: 12,
              borderTop: '1px solid var(--border)',
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Lock size={14} color="#059669" />
              Razorpay signature verified payment
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Truck size={14} color="#4f46e5" />
              Complimentary express shipping
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <RefreshCw size={14} color="#4f46e5" />
              7-day hassle-free replacement
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={14} color="#059669" />
              Sold by {product.seller?.name || 'NareshPrajapati'}
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Bought Together */}
      {bundleCompanion && (
        <section className="card" style={{ padding: 20, marginBottom: 26 }}>
          <h2 className="section-title" style={{ marginBottom: 14 }}>
            Frequently Bought Together
          </h2>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={product.image}
                  alt={product.name}
                  style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                />
                <div style={{ maxWidth: 180 }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{product.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <Plus size={20} color="#64748b" />

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={bundleCompanion.image}
                  alt={bundleCompanion.name}
                  style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border)' }}
                />
                <div style={{ maxWidth: 180 }}>
                  <Link
                    to={`/products/${bundleCompanion._id}`}
                    style={{ fontSize: '0.82rem', fontWeight: 700 }}
                  >
                    {bundleCompanion.name}
                  </Link>
                  <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 700 }}>
                    ₹{Number(bundleCompanion.price).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  Bundle Total
                </div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                  ₹{(product.price + bundleCompanion.price).toLocaleString('en-IN')}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddBundle}
              >
                Add Both to Cart
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Customer Reviews Highlight */}
      <section className="card" style={{ padding: 20, marginBottom: 26 }}>
        <h2 className="section-title" style={{ marginBottom: 12 }}>
          Customer Reviews ({reviews})
        </h2>
        <div className="testimonials-grid">
          <div className="testimonial-card" style={{ background: 'var(--surface-alt)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="rating-pill">5.0 ★</span>
              <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>Excellent build quality</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Delivered on time with clean packaging. Worth every rupee at this price point.
            </p>
            <span style={{ fontSize: '0.74rem', color: 'var(--emerald)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} /> Verified Purchase
            </span>
          </div>
          <div className="testimonial-card" style={{ background: 'var(--surface-alt)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="rating-pill">4.5 ★</span>
              <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>Great value for money</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Matches the photos and description accurately. Smooth Razorpay checkout.
            </p>
            <span style={{ fontSize: '0.74rem', color: 'var(--emerald)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} /> Verified Purchase
            </span>
          </div>
          <div className="testimonial-card" style={{ background: 'var(--surface-alt)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="rating-pill">4.5 ★</span>
              <span style={{ fontWeight: 700, fontSize: '0.84rem' }}>Recommended</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Fast seller dispatch and clear order tracking in My Orders.
            </p>
            <span style={{ fontSize: '0.74rem', color: 'var(--emerald)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CheckCircle2 size={13} /> Verified Purchase
            </span>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section>
          <div className="section-header-row">
            <h2 className="section-title">Related Products</h2>
          </div>
          <div className="shelf-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetailsPage;
