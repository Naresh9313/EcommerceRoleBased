import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const CartPage = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const navigate = useNavigate();

  const totalMrp = cart.items.reduce((sum, { product, quantity }) => {
    const mrp =
      product.originalPrice && product.originalPrice > product.price
        ? product.originalPrice
        : Math.round(product.price * 1.2);
    return sum + mrp * quantity;
  }, 0);
  const totalDiscount = Math.max(0, totalMrp - cart.subtotal);

  return (
    <div>
      {cart.items.length > 0 && (
        <div className="stepper">
          <div className="step-item active">
            <span className="step-num">1</span>
            <span>Shopping Cart</span>
          </div>
          <div className="step-line" />
          <div className="step-item">
            <span className="step-num">2</span>
            <span>Shipping &amp; Razorpay</span>
          </div>
          <div className="step-line" />
          <div className="step-item">
            <span className="step-num">3</span>
            <span>Order Confirmed</span>
          </div>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: '1.55rem', fontWeight: 800 }}>
          My Cart ({cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'})
        </h1>
        {cart.items.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={clearCart}>
            Clear Cart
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
          <h3>Your NareshPrajapati cart is empty</h3>
          <p>Looks like you haven&apos;t added anything yet. Explore top deals now!</p>
          <Link to="/" className="btn btn-primary">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="card" style={{ padding: 18 }}>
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
                      width: 90,
                      height: 90,
                      objectFit: 'cover',
                      borderRadius: 10,
                      background: '#f8fafc',
                      border: '1px solid var(--border)',
                    }}
                  />
                </Link>
                <div style={{ flex: 1, minWidth: 170 }}>
                  <div className="product-brand">
                    {product.brand || product.category}
                  </div>
                  <Link
                    to={`/products/${product._id}`}
                    style={{ fontWeight: 700, fontSize: '1rem' }}
                  >
                    {product.name}
                  </Link>
                  <p style={{ fontWeight: 800, color: 'var(--text)', marginTop: 4 }}>
                    ₹{Number(product.price).toLocaleString('en-IN')}
                  </p>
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
                fontSize: '0.92rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                letterSpacing: '0.04em',
                paddingBottom: 12,
                borderBottom: '1px solid var(--border)',
                marginBottom: 14,
              }}
            >
              Price Details
            </h2>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 10,
                fontSize: '0.92rem',
              }}
            >
              <span>Price ({cart.totalItems} items)</span>
              <span>₹{Number(totalMrp).toLocaleString('en-IN')}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 10,
                fontSize: '0.92rem',
              }}
            >
              <span>Discount</span>
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                -₹{Number(totalDiscount).toLocaleString('en-IN')}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 16,
                fontSize: '0.92rem',
              }}
            >
              <span>Delivery Charges</span>
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                FREE
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 14,
                borderTop: '1px dashed var(--border)',
                fontSize: '1.18rem',
                fontWeight: 800,
                marginBottom: 14,
              }}
            >
              <span>Total Amount</span>
              <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
            </div>

            {totalDiscount > 0 && (
              <div
                style={{
                  background: 'var(--success-soft)',
                  color: 'var(--success)',
                  padding: '8px 12px',
                  borderRadius: 8,
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                You will save ₹{Number(totalDiscount).toLocaleString('en-IN')} on this order!
              </div>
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
              <ShieldCheck size={16} color="#16a34a" />
              Safe and Secure Payments via Razorpay.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
