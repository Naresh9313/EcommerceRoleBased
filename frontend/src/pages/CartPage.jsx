import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Tag,
  Heart,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '../context/StoreContext';

const VALID_COUPONS = {
  SAVE10: 10,
  WELCOME15: 15,
};

const CartPage = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
  } = useStore();
  const navigate = useNavigate();

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const totalMrp = cart.items.reduce((sum, { product, quantity }) => {
    const mrp =
      product.originalPrice && product.originalPrice > product.price
        ? product.originalPrice
        : Math.round(product.price * 1.2);
    return sum + mrp * quantity;
  }, 0);

  const productDiscount = Math.max(0, totalMrp - cart.subtotal);
  const couponSavings = appliedCoupon
    ? Math.round((cart.subtotal * appliedCoupon.percent) / 100)
    : 0;
  const finalEstimated = Math.max(0, cart.subtotal - couponSavings);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    if (VALID_COUPONS[code]) {
      setAppliedCoupon({ code, percent: VALID_COUPONS[code] });
      toast.success(`Coupon ${code} (${VALID_COUPONS[code]}% off preview) applied!`);
    } else {
      toast.error('Invalid coupon code. Try SAVE10 or WELCOME15.');
    }
  };

  const handleSaveForLater = async (productId) => {
    await toggleWishlist(productId);
    await removeFromCart(productId);
  };

  return (
    <div>
      {cart.items.length > 0 && (
        <div className="stepper">
          <div className="step-item active">
            <span className="step-num">1</span>
            <span>Shopping Bag</span>
          </div>
          <div className="step-line" />
          <div className="step-item">
            <span className="step-num">2</span>
            <span>Delivery Address</span>
          </div>
          <div className="step-line" />
          <div className="step-item">
            <span className="step-num">3</span>
            <span>Order Summary</span>
          </div>
          <div className="step-line" />
          <div className="step-item">
            <span className="step-num">4</span>
            <span>Payment &amp; Confirm</span>
          </div>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
        }}
      >
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
          Shopping Bag ({cart.totalItems}{' '}
          {cart.totalItems === 1 ? 'item' : 'items'})
        </h1>
        {cart.items.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={clearCart}>
            Clear Bag
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="card empty-state">
          <ShoppingCart
            size={44}
            color="#94a3b8"
            style={{ margin: '0 auto 12px' }}
          />
          <h3>Your NareshPrajapati shopping bag is empty</h3>
          <p>Discover curated products and add items to get started.</p>
          <Link to="/" className="btn btn-primary">
            Explore Store
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="card" style={{ padding: 20 }}>
            {cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '16px 0',
                  borderBottom: '1px solid var(--border)',
                  flexWrap: 'wrap',
                }}
              >
                <Link to={`/products/${product._id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: 88,
                      height: 88,
                      objectFit: 'cover',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                    }}
                  />
                </Link>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <div className="product-brand">
                    {product.brand || product.category}
                  </div>
                  <Link
                    to={`/products/${product._id}`}
                    style={{ fontWeight: 700, fontSize: '0.98rem' }}
                  >
                    {product.name}
                  </Link>
                  <div style={{ fontWeight: 800, color: 'var(--navy)', marginTop: 4 }}>
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSaveForLater(product._id)}
                    style={{
                      marginTop: 6,
                      border: 'none',
                      background: 'none',
                      color: 'var(--accent)',
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <Heart size={12} /> Move to Wishlist
                  </button>
                </div>

                <div className="qty-control">
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(product._id, quantity - 1)
                    }
                  >
                    -
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQuantity(product._id, quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>

                <div style={{ minWidth: 95, textAlign: 'right', fontWeight: 800 }}>
                  ₹{(product.price * quantity).toLocaleString('en-IN')}
                </div>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => removeFromCart(product._id)}
                  title="Remove item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h2
              style={{
                fontSize: '0.9rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: 'var(--text-subtle)',
                letterSpacing: '0.04em',
                paddingBottom: 12,
                borderBottom: '1px solid var(--border)',
                marginBottom: 14,
              }}
            >
              Price Summary
            </h2>

            {/* Coupon Input */}
            <form
              onSubmit={handleApplyCoupon}
              style={{ display: 'flex', gap: 8, marginBottom: 16 }}
            >
              <input
                type="text"
                className="form-input"
                placeholder="Coupon code (SAVE10)"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="submit" className="btn btn-navy btn-sm">
                <Tag size={14} />
                Apply
              </button>
            </form>

            {appliedCoupon && (
              <div
                style={{
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  padding: '6px 10px',
                  borderRadius: 6,
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  marginBottom: 12,
                  display: 'flex',
                  justifyContent: 'space-between',
                }}
              >
                <span>Code {appliedCoupon.code} applied</span>
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(null)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', fontWeight: 800 }}
                >
                  ×
                </button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total MRP ({cart.totalItems} items)</span>
                <span>₹{Number(totalMrp).toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Catalog Discount</span>
                <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                  -₹{Number(productDiscount).toLocaleString('en-IN')}
                </span>
              </div>
              {couponSavings > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Promo Preview ({appliedCoupon.code})</span>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                    -₹{Number(couponSavings).toLocaleString('en-IN')}
                  </span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Shipping Charges</span>
                <span style={{ color: 'var(--emerald)', fontWeight: 700 }}>
                  FREE
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 14,
                marginTop: 14,
                borderTop: '1px dashed var(--border-strong)',
                fontSize: '1.16rem',
                fontWeight: 800,
                marginBottom: 16,
              }}
            >
              <span>Total Payable</span>
              <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
            </div>

            {couponSavings > 0 && (
              <p style={{ fontSize: '0.74rem', color: 'var(--text-subtle)', marginBottom: 12 }}>
                Estimated promo value: ₹{finalEstimated.toLocaleString('en-IN')} (Razorpay charges verified server cart total: ₹{cart.subtotal.toLocaleString('en-IN')}).
              </p>
            )}

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowRight size={17} />
            </button>

            <p
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginTop: 12,
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <ShieldCheck size={16} color="#059669" />
              256-bit Encrypted Razorpay Checkout
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
