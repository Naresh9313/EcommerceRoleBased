import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Edit, Trash2, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';

const ProductCard = ({ product, onDelete }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const { user } = useAuth();
  const wishlisted = isInWishlist(product._id);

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
        <button
          className="wishlist-float-btn"
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={17}
            fill={wishlisted ? '#ef4444' : 'none'}
            color={wishlisted ? '#ef4444' : '#334155'}
          />
        </button>
      </div>

      <div className="product-body">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="product-brand">
            {product.brand || product.category}
          </span>
          <span
            style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            {product.category}
          </span>
        </div>

        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <div className="rating-row">
          <span className="rating-pill">
            {rating}
            <Star size={11} fill="#fff" strokeWidth={0} />
          </span>
          <span className="rating-count">({reviews})</span>
        </div>

        <div className="price-row">
          <span className="product-price">
            ₹{Number(product.price).toLocaleString('en-IN')}
          </span>
          <span className="product-mrp">
            ₹{Number(mrp).toLocaleString('en-IN')}
          </span>
          {discountPct > 0 && (
            <span className="product-off-text">{discountPct}% off</span>
          )}
        </div>

        <div className="product-meta">
          <span>Seller: {product.seller?.name || 'NareshPrajapati'}</span>
          <span
            className={`status-badge ${
              product.stock > 0 ? 'in-stock' : 'out-of-stock'
            }`}
          >
            {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div className="product-actions">
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            disabled={product.stock < 1}
            onClick={() => addToCart(product._id, 1)}
          >
            <ShoppingCart size={15} />
            {product.stock > 0 ? 'Add to Cart' : 'Unavailable'}
          </button>

          {canModify && (
            <>
              <Link
                to={`/products/edit/${product._id}`}
                className="btn btn-secondary btn-sm"
                title="Edit Product"
              >
                <Edit size={15} />
              </Link>
              {onDelete && (
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => onDelete(product._id)}
                  title="Delete Product"
                >
                  <Trash2 size={15} />
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
