import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Edit,
  Trash2,
  Package,
  ShoppingBag,
  IndianRupee,
  LayoutDashboard,
  ArrowLeft,
  Search,
  Boxes,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const SellerDashboardPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tableSearch, setTableSearch] = useState('');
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

  const totalEarnings = orders.reduce(
    (sum, o) => sum + Number(o.sellerSubtotal ?? o.totalAmount ?? 0),
    0
  );
  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  const query = tableSearch.trim().toLowerCase();
  const filteredProducts = products.filter(
    (p) =>
      !query ||
      p.name?.toLowerCase().includes(query) ||
      p.category?.toLowerCase().includes(query)
  );
  const filteredOrders = orders.filter(
    (o) =>
      !query ||
      o._id.toLowerCase().includes(query) ||
      o.user?.name?.toLowerCase().includes(query) ||
      o.orderStatus?.toLowerCase().includes(query)
  );

  return (
    <div className="saas-shell">
      <aside className="saas-sidebar">
        <div className="saas-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="stat-icon-box"
              style={{ width: 36, height: 36, background: '#eff6ff', color: '#2563eb' }}
            >
              <LayoutDashboard size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Seller Hub</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {user?.name}
              </div>
            </div>
          </div>
        </div>

        <nav className="saas-nav">
          <button
            type="button"
            className={`saas-nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('products');
              setTableSearch('');
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <ShoppingBag size={16} />
              My Catalog
            </span>
            <span className="saas-nav-count">{products.length}</span>
          </button>

          <button
            type="button"
            className={`saas-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('orders');
              setTableSearch('');
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Package size={16} />
              Seller Orders
            </span>
            <span className="saas-nav-count">{orders.length}</span>
          </button>
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/products/new" className="btn btn-primary btn-sm">
            <PlusCircle size={15} />
            Add Product
          </Link>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={15} />
            Back to Storefront
          </Link>
        </div>
      </aside>

      <div className="saas-main">
        <div className="saas-topbar">
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              Seller Workspace ({user?.role === 'admin' ? 'All Store Inventory' : 'My Products'})
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Manage your product listings, inventory counts, and orders containing
              your items.
            </p>
          </div>

          <Link to="/products/new" className="btn btn-amz-yellow btn-sm">
            <PlusCircle size={15} />
            Add Product
          </Link>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="card stat-card">
            <div>
              <div className="stat-label">Seller Revenue</div>
              <div className="stat-value">
                ₹{Number(totalEarnings).toLocaleString('en-IN')}
              </div>
              <div className="stat-sub">From {orders.length} order(s)</div>
            </div>
            <div className="stat-icon-box" style={{ background: '#dcfce7', color: '#15803d' }}>
              <IndianRupee size={22} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Listed Products</div>
              <div className="stat-value">{products.length}</div>
              <div className="stat-sub">Cloudinary-hosted images</div>
            </div>
            <div className="stat-icon-box" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <ShoppingBag size={22} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Total Units in Stock</div>
              <div className="stat-value">{totalStockUnits}</div>
              <div className="stat-sub">Across all active listings</div>
            </div>
            <div className="stat-icon-box" style={{ background: '#fef3c7', color: '#b45309' }}>
              <Boxes size={22} />
            </div>
          </div>
        </div>

        <div className="card data-panel">
          <div className="data-panel-header">
            <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>
              {activeTab === 'products'
                ? `My Products (${filteredProducts.length})`
                : `Orders Containing My Products (${filteredOrders.length})`}
            </div>

            <div style={{ position: 'relative', minWidth: 240 }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: '#64748b',
                }}
              />
              <input
                type="text"
                className="form-input"
                style={{ paddingLeft: 32, paddingTop: 7, paddingBottom: 7 }}
                placeholder={`Filter ${activeTab}...`}
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>
          </div>

          {activeTab === 'products' ? (
            filteredProducts.length === 0 ? (
              <div className="empty-state">
                <h3>No products listed yet</h3>
                <p>Add your first product with a Cloudinary image upload.</p>
                <Link to="/products/new" className="btn btn-primary">
                  Add Product
                </Link>
              </div>
            ) : (
              <div className="table-wrap">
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
                    {filteredProducts.map((product) => (
                      <tr key={product._id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img
                              src={product.image}
                              alt={product.name}
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid var(--border)',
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
                        <td>
                          <span
                            className={`status-badge ${
                              product.stock > 0 ? 'in-stock' : 'out-of-stock'
                            }`}
                          >
                            {product.stock}
                          </span>
                        </td>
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
          ) : filteredOrders.length === 0 ? (
            <div className="empty-state">
              <h3>No orders for your products yet</h3>
              <p>When customers purchase your products, those orders appear here.</p>
            </div>
          ) : (
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredOrders.map((order) => (
                <div
                  key={order._id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    padding: 16,
                  }}
                >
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
                          fontSize: '0.82rem',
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

                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.88rem',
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
                      fontSize: '0.84rem',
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
      </div>
    </div>
  );
};

export default SellerDashboardPage;
