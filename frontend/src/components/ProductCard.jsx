import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Edit, Trash2 } from 'lucide-react';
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

  return (
    <div className="card product-card">
      <div className="product-image-wrap">
        <Link to={`/products/${product._id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        <span className="category-float-pill">{product.category}</span>
        <button
          className="wishlist-float-btn"
          onClick={() => toggleWishlist(product._id)}
          aria-label="Toggle wishlist"
          title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={18}
            fill={wishlisted ? '#ef4444' : 'none'}
            color={wishlisted ? '#ef4444' : '#334155'}
          />
        </button>
      </div>

      <div className="product-body">
        <Link to={`/products/${product._id}`} className="product-title">
          {product.name}
        </Link>

        <div className="product-meta">
          <span>By {product.seller?.name || 'Store Seller'}</span>
          <span
            className={`status-badge ${
              product.stock > 0 ? 'in-stock' : 'out-of-stock'
            }`}
          >
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="product-price">
          ₹{Number(product.price).toLocaleString('en-IN')}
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
