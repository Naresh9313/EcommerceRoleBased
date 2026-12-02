import { Link } from 'react-router-dom';
import { Heart, Edit, Trash2, Star, Clock, Eye } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onDelete, onQuickView }) => {
  const { cart, addToCart, updateCartQuantity, toggleWishlist, isInWishlist } =
    useStore();
  const { user } = useAuth();
  const wishlisted = isInWishlist(product._id);

  const cartEntry = cart.items.find(
    (item) => item.product?._id === product._id
  );
  const qtyInCart = cartEntry ? cartEntry.quantity : 0;

  const canModify =
    user &&
    (user.role === 'admin' ||
      (user.role === 'salesperson' &&
        (product.seller?._id === user._id || product.seller === user._id)));

  const mrp =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice
      : Math.round(product.price * 1.2);
  const discountPct = Math.round(((mrp - product.price) / mrp) * 100);
  const rating = product.rating ? Number(product.rating).toFixed(1) : '4.5';
  const reviews = product.numReviews ?? 24;

  return (
    <div className="card product-card">
      <div className="product-image-wrap">
        <Link to={`/products/${product._id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>

        {discountPct > 0 && (
          <span className="discount-badge">{discountPct}% OFF</span>
        )}

        <span className="eta-badge">
          <Clock size={11} color="#0c831f" />
          15 MINS
        </span>

        <button
          className="wishlist-float-btn"
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={16}
            fill={wishlisted ? '#f43f5e' : 'none'}
            color={wishlisted ? '#f43f5e' : '#4b5563'}
          />
        </button>

        {onQuickView && (
          <button
            type="button"
            className="quick-view-pill"
            onClick={() => onQuickView(product)}
          >
            <Eye size={12} />
            Quick View
          </button>
        )}
      </div>

      <div className="product-body">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span className="product-brand">
            {product.brand || product.category}
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: product.stock > 0 ? 'var(--blinkit-green)' : 'var(--danger)',
            }}
          >
            {product.stock > 0 ? `${product.stock} left` : 'Out of Stock'}
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <div className="rating-row">
          <span className="rating-pill">
            {rating}
            <Star size={10} fill="#fff" strokeWidth={0} />
          </span>
          <span className="rating-count">({reviews})</span>
        </div>

        <div className="price-action-row">
          <div>
            <span className="product-price">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
            <span className="product-mrp">
              ₹{Number(mrp).toLocaleString('en-IN')}
            </span>
          </div>

          {qtyInCart > 0 ? (
            <div className="bk-qty-stepper">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => updateCartQuantity(product._id, qtyInCart - 1)}
              >
                -
              </button>
              <span>{qtyInCart}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => updateCartQuantity(product._id, qtyInCart + 1)}
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="bk-add-btn"
              disabled={product.stock < 1}
              onClick={() => addToCart(product._id, 1)}
            >
              {product.stock > 0 ? 'ADD' : 'SOLD'}
            </button>
          )}
        </div>

        {canModify && (
          <div
            style={{
              display: 'flex',
              gap: 6,
              marginTop: 6,
              paddingTop: 6,
              borderTop: '1px solid #f1f5f9',
            }}
          >
            <Link
              to={`/products/edit/${product._id}`}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
              title="Edit Product"
            >
              <Edit size={13} />
              Edit
            </Link>
            {onDelete && (
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(product._id)}
                title="Delete Product"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
