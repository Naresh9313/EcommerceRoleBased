import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useStore } from '../context/StoreContext';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch (error) {
        toast.error('Product not found.');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  if (loading) return <LoadingSpinner text="Loading product details..." />;
  if (!product) return null;

  const wishlisted = isInWishlist(product._id);

  return (
    <div>
      <Link
        to="/"
        className="btn btn-secondary btn-sm"
        style={{ marginBottom: 20 }}
      >
        <ArrowLeft size={16} />
        Back to Shop
      </Link>

      <div
        className="card two-col-layout"
        style={{ padding: 24, alignItems: 'center' }}
      >
        <div
          style={{
            borderRadius: 12,
            overflow: 'hidden',
            background: '#f1f5f9',
            maxHeight: 440,
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="role-pill salesperson">{product.category}</span>
            <span
              className={`status-badge ${
                product.stock > 0 ? 'in-stock' : 'out-of-stock'
              }`}
            >
              {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </span>
          </div>

          <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
            {product.name}
          </h1>

          <div className="product-price" style={{ fontSize: '1.7rem' }}>
            ₹{Number(product.price).toLocaleString('en-IN')}
          </div>

          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div
            style={{
              padding: '12px 14px',
              background: 'var(--surface-alt)',
              borderRadius: 8,
              fontSize: '0.88rem',
            }}
          >
            Sold by: <strong>{product.seller?.name || 'Verified Seller'}</strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="qty-control">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(product.stock || 1, q + 1))
                }
              >
                +
              </button>
            </div>

            <button
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={product.stock < 1}
              onClick={() => addToCart(product._id, quantity)}
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => toggleWishlist(product._id)}
              title="Toggle Wishlist"
            >
              <Heart
                size={18}
                fill={wishlisted ? '#ef4444' : 'none'}
                color={wishlisted ? '#ef4444' : '#334155'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailsPage;
