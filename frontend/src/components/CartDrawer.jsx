import { Link, useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const CartDrawer = () => {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();
  const navigate = useNavigate();

  if (!cartDrawerOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={() => setCartDrawerOpen(false)}
    >
      <aside
        className="cart-drawer"
        aria-label="Shopping cart drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cart-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={19} color="#4f46e5" />
            <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>
              Your Bag ({cart.totalItems})
            </h3>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ padding: '5px 8px' }}
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close cart drawer"
          >
            <X size={17} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {cart.items.length === 0 ? (
            <div className="empty-state" style={{ padding: '40px 10px' }}>
              <ShoppingBag
                size={40}
                color="#94a3b8"
                style={{ margin: '0 auto 10px' }}
              />
              <h3>Your bag is empty</h3>
              <p>Add items from the store to see them here.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/');
                }}
              >
                Explore Store
              </button>
            </div>
          ) : (
            cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  gap: 12,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--border)',
                  alignItems: 'center',
                }}
              >
                <img
                  src={product.image}
                  alt={product.name}
                  style={{
                    width: 62,
                    height: 62,
                    objectFit: 'cover',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/products/${product._id}`}
                    onClick={() => setCartDrawerOpen(false)}
                    style={{
                      fontWeight: 700,
                      fontSize: '0.86rem',
                      display: 'block',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {product.name}
                  </Link>
                  <div
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--navy)',
                      margin: '3px 0 6px',
                    }}
                  >
                    ₹{Number(product.price).toLocaleString('en-IN')}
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
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => removeFromCart(product._id)}
                  title="Remove item"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="cart-drawer-footer">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 800,
                fontSize: '1.04rem',
                marginBottom: 12,
              }}
            >
              <span>Subtotal</span>
              <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
              >
                View Cart
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
              >
                Checkout
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
