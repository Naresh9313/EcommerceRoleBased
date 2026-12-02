import { Link } from 'react-router-dom';
import {
  Heart,
  Edit,
  Trash2,
  Star,
  Clock,
  Eye,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

const getProductBadge = (product) => {
  const reviews = product.numReviews ?? 0;
  const rating = product.rating ?? 4.5;
  if (reviews >= 250) return { label: 'Bestseller', cls: 'bestseller' };
  if (rating >= 4.6) return { label: 'Trending', cls: 'trending' };
  return { label: 'New Arrival', cls: 'new-arrival' };
};

const ProductCard = ({ product, viewMode = 'grid', onDelete, onQuickView }) => {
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
  const badge = getProductBadge(product);

  return (
    <div
      className={`card product-card ${viewMode === 'list' ? 'list-mode' : ''}`}
    >
      <div className="product-image-wrap">
        <Link to={`/products/${product._id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>

        <span className={`product-tag-badge ${badge.cls}`}>{badge.label}</span>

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
            fill={wishlisted ? '#e11d48' : 'none'}
            color={wishlisted ? '#e11d48' : '#475569'}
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
            className={`status-badge ${
              product.stock > 0 ? 'in-stock' : 'out-of-stock'
            }`}
          >
            {product.stock > 0 ? `${product.stock} left` : 'Out of Stock'}
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        {viewMode === 'list' && (
          <p
            style={{
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
              lineHeight: 1.5,
              margin: '2px 0',
            }}
          >
            {product.description}
          </p>
        )}

        <div className="rating-row">
          <span className="rating-pill">
            {rating}
            <Star size={10} fill="#fff" strokeWidth={0} />
          </span>
          <span className="rating-count">({reviews})</span>
          {discountPct > 0 && (
            <span className="product-off-text">{discountPct}% off</span>
          )}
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
              onClick={() => addToCart(product._id, 1, false)}
            >
              {product.stock > 0 ? 'ADD' : 'SOLD'}
            </button>
          )}
        </div>

        {canModify && (
          <div className="product-actions" style={{ borderTop: '1px solid #f1f5f9', paddingTop: 6 }}>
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
