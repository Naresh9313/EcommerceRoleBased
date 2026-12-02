import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ShieldCheck } from 'lucide-react';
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
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            My Wishlist ({wishlist.length})
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Saved items on NareshPrajapati.in — move them to your cart anytime.
          </p>
        </div>
        <Link to="/" className="btn btn-secondary btn-sm">
          Browse Store
        </Link>
      </div>

      {wishlist.length === 0 ? (
        <div className="card empty-state">
          <Heart size={42} color="#94a3b8" style={{ margin: '0 auto 12px' }} />
          <h3>Your wishlist is empty</h3>
          <p>Tap the heart icon on any product to save it here.</p>
          <Link to="/" className="btn btn-amz-yellow">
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
              </div>
              <div className="product-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="product-brand">
                    {product.brand || product.category}
                  </span>
                  <span className="np-assured">
                    <ShieldCheck size={11} /> NP Assured
                  </span>
                </div>
                <Link to={`/products/${product._id}`} className="product-title">
                  {product.name}
                </Link>
                <div className="product-price">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </div>
                <div className="product-actions">
                  <button
                    className="btn btn-amz-yellow btn-sm"
                    style={{ flex: 1 }}
                    disabled={product.stock < 1}
                    onClick={() => moveToCart(product._id)}
                  >
                    <ShoppingCart size={14} />
                    Move to Cart
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => toggleWishlist(product._id)}
                    title="Remove from wishlist"
                  >
                    <Trash2 size={14} />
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
