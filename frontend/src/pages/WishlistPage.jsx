import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const WishlistPage = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  const moveToCart = async (productId) => {
    const ok = await addToCart(productId, 1);
    if (ok) {
      await toggleWishlist(productId);
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 20 }}>
        My Wishlist ({wishlist.length})
      </h1>

      {wishlist.length === 0 ? (
        <div className="card empty-state">
          <Heart size={42} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <h3>Your wishlist is empty</h3>
          <p>Save items you love while browsing and buy them anytime.</p>
          <Link to="/" className="btn btn-primary">
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {wishlist.map((product) => (
            <div key={product._id} className="card product-card">
              <div className="product-image-wrap">
                <Link to={`/products/${product._id}`}>
                  <img src={product.image} alt={product.name} />
                </Link>
                <span className="category-float-pill">{product.category}</span>
              </div>
              <div className="product-body">
                <Link to={`/products/${product._id}`} className="product-title">
                  {product.name}
                </Link>
                <div className="product-price">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </div>
                <div className="product-actions">
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    disabled={product.stock < 1}
                    onClick={() => moveToCart(product._id)}
                  >
                    <ShoppingCart size={15} />
                    Move to Cart
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleWishlist(product._id)}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
