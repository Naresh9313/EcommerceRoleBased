import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit, Trash2, Package, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const SellerDashboardPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        api.get('/products/seller/my-products'),
        api.get('/orders/seller-orders'),
      ]);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
    } catch (error) {
      toast.error('Failed to load seller dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (productId) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${productId}`);
      toast.success('Product deleted');
      setProducts((prev) => prev.filter((p) => p._id !== productId));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <LoadingSpinner text="Loading Seller Hub..." />;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
            Seller Hub ({user?.role === 'admin' ? 'All Products' : 'My Products'})
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Manage your product catalog and track customer orders containing
            your items.
          </p>
        </div>

        <Link to="/products/new" className="btn btn-primary">
          <PlusCircle size={18} />
          Add Product
        </Link>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <ShoppingBag size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          My Products ({products.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <Package size={15} style={{ marginRight: 6, verticalAlign: 'middle' }} />
          Orders Containing My Products ({orders.length})
        </button>
      </div>

      {activeTab === 'products' ? (
        products.length === 0 ? (
          <div className="card empty-state">
            <h3>No products listed yet</h3>
            <p>Add your first product with a Cloudinary image upload.</p>
            <Link to="/products/new" className="btn btn-primary">
              Add Product
            </Link>
          </div>
        ) : (
          <div className="card table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <img
                          src={product.image}
                          alt={product.name}
                          style={{
                            width: 48,
                            height: 48,
                            objectFit: 'cover',
                            borderRadius: 8,
                          }}
                        />
                        <Link
                          to={`/products/${product._id}`}
                          style={{ fontWeight: 600 }}
                        >
                          {product.name}
                        </Link>
                      </div>
                    </td>
                    <td>{product.category}</td>
                    <td style={{ fontWeight: 700 }}>
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </td>
                    <td>{product.stock}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <Link
                          to={`/products/edit/${product._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <Edit size={14} />
                          Edit
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(product._id)}
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : orders.length === 0 ? (
        <div className="card empty-state">
          <h3>No orders for your products yet</h3>
          <p>When customers purchase your products, those orders appear here.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map((order) => (
            <div key={order._id} className="card" style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  paddingBottom: 10,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <div>
                  <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
                  <span
                    style={{
                      marginLeft: 10,
                      fontSize: '0.84rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Customer: {order.user?.name} ({order.user?.email})
                  </span>
                </div>
                <span className={`status-badge ${order.orderStatus}`}>
                  {order.orderStatus}
                </span>
              </div>

              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <strong>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </strong>
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: 10,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.88rem',
                }}
              >
                <span style={{ color: 'var(--text-muted)' }}>
                  {new Date(order.createdAt).toLocaleString()}
                </span>
                <strong>
                  Your Earnings: ₹
                  {Number(
                    order.sellerSubtotal ?? order.totalAmount
                  ).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerDashboardPage;
