import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const CartPage = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart } = useStore();
  const navigate = useNavigate();

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
        }}
      >
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
          Shopping Cart ({cart.totalItems})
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
            size={42}
            color="#94a3b8"
            style={{ margin: '0 auto 12px' }}
          />
          <h3>Your cart is empty</h3>
          <p>Add products to your cart to proceed to checkout.</p>
          <Link to="/" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="two-col-layout">
          <div className="card" style={{ padding: 16 }}>
            {cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  padding: '14px 0',
                  borderBottom: '1px solid var(--border)',
                  flexWrap: 'wrap',
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: 82,
                    height: 82,
                    objectFit: 'cover',
                    borderRadius: 8,
                    background: '#f1f5f9',
                  }}
                />
                <div style={{ flex: 1, minWidth: 160 }}>
                  <Link
                    to={`/products/${product._id}`}
                    style={{ fontWeight: 700, fontSize: '1rem' }}
                  >
                    {product.name}
                  </Link>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    {product.category}
                  </p>
                  <p style={{ fontWeight: 700, color: 'var(--primary)', marginTop: 4 }}>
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

                <div style={{ minWidth: 95, textAlign: 'right', fontWeight: 700 }}>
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
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16 }}>
              Order Summary
            </h2>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 10,
                color: 'var(--text-muted)',
              }}
            >
              <span>Items ({cart.totalItems})</span>
              <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 16,
                color: 'var(--text-muted)',
              }}
            >
              <span>Shipping</span>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>
                Free
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 14,
                borderTop: '1px solid var(--border)',
                fontSize: '1.15rem',
                fontWeight: 800,
                marginBottom: 20,
              }}
            >
              <span>Total</span>
              <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
