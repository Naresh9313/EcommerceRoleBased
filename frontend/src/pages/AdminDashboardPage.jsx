import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit,
  Trash2,
  PlusCircle,
  IndianRupee,
  ShoppingCart,
  Package,
  Users,
  Shield,
  Search,
  ArrowLeft,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
const USER_ROLES = ['user', 'salesperson', 'admin'];

const AdminDashboardPage = () => {
  const { user: currentAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [tableSearch, setTableSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, usersRes, productsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/orders'),
        api.get('/admin/users'),
        api.get('/products', { params: { limit: 100 } }),
      ]);
      setStats(statsRes.data.stats);
      setOrders(ordersRes.data.orders || []);
      setUsers(usersRes.data.users || []);
      setProducts(productsRes.data.products || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to load admin dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminData();
  }, [fetchAdminData]);

  const handleOrderStatusChange = async (orderId, orderStatus) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, {
        orderStatus,
      });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data.order : o))
      );
      toast.success(`Order status updated to ${orderStatus}`);
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data.stats);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleUserRoleChange = async (userId, role) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === userId ? data.user : u)));
      toast.success(`User role updated to ${role}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Role update failed');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user account?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers((prev) => prev.filter((u) => u._id !== userId));
      toast.success('User removed');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete user');
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${productId}`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      toast.success('Product deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete product');
    }
  };

  if (loading) return <LoadingSpinner text="Loading Admin Control Panel..." />;

  const query = tableSearch.trim().toLowerCase();
  const filteredOrders = orders.filter(
    (o) =>
      !query ||
      o._id.toLowerCase().includes(query) ||
      o.user?.name?.toLowerCase().includes(query) ||
      o.user?.email?.toLowerCase().includes(query) ||
      o.orderStatus?.toLowerCase().includes(query)
  );
  const filteredUsers = users.filter(
    (u) =>
      !query ||
      u.name?.toLowerCase().includes(query) ||
      u.email?.toLowerCase().includes(query) ||
      u.role?.toLowerCase().includes(query)
  );
  const filteredProducts = products.filter(
    (p) =>
      !query ||
      p.name?.toLowerCase().includes(query) ||
      p.category?.toLowerCase().includes(query) ||
      p.seller?.name?.toLowerCase().includes(query)
  );

  return (
    <div className="saas-shell">
      {/* Persistent SaaS Sidebar */}
      <aside className="saas-sidebar">
        <div className="saas-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className="stat-icon-box"
              style={{ width: 36, height: 36, background: '#fef3c7', color: '#b45309' }}
            >
              <Shield size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem' }}>Admin Console</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                NareshPrajapati.in
              </div>
            </div>
          </div>
        </div>

        <nav className="saas-nav">
          <button
            type="button"
            className={`saas-nav-item ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('orders');
              setTableSearch('');
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <ShoppingCart size={16} />
              All Orders
            </span>
            <span className="saas-nav-count">{orders.length}</span>
          </button>

          <button
            type="button"
            className={`saas-nav-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('users');
              setTableSearch('');
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Users size={16} />
              Users &amp; Roles
            </span>
            <span className="saas-nav-count">{users.length}</span>
          </button>

          <button
            type="button"
            className={`saas-nav-item ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => {
              setActiveTab('products');
              setTableSearch('');
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Package size={16} />
              All Products
            </span>
            <span className="saas-nav-count">{products.length}</span>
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

      {/* Main Workspace */}
      <div className="saas-main">
        <div className="saas-topbar">
          <div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
              Platform Overview &amp; Management
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              Monitor sales performance, manage order fulfillment, user roles,
              and marketplace inventory.
            </p>
          </div>
          <Link to="/products/new" className="btn btn-amz-yellow btn-sm">
            <PlusCircle size={15} />
            New Product
          </Link>
        </div>

        {/* KPI Cards */}
        {stats && (
          <div className="stats-grid">
            <div className="card stat-card">
              <div>
                <div className="stat-label">Total Revenue</div>
                <div className="stat-value">
                  ₹{Number(stats.totalSales || 0).toLocaleString('en-IN')}
                </div>
                <div className="stat-sub" style={{ color: 'var(--success)', fontWeight: 600 }}>
                  <TrendingUp size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Verified Razorpay Orders
                </div>
              </div>
              <div className="stat-icon-box" style={{ background: '#dcfce7', color: '#15803d' }}>
                <IndianRupee size={22} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Total Orders</div>
                <div className="stat-value">{stats.totalOrders}</div>
                <div className="stat-sub">
                  Processing: {stats.statusBreakdown?.Processing || 0} &bull; Delivered:{' '}
                  {stats.statusBreakdown?.Delivered || 0}
                </div>
              </div>
              <div className="stat-icon-box" style={{ background: '#eff6ff', color: '#2563eb' }}>
                <ShoppingCart size={22} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Active Products</div>
                <div className="stat-value">{stats.totalProducts}</div>
                <div className="stat-sub">Hosted with Cloudinary CDN</div>
              </div>
              <div className="stat-icon-box" style={{ background: '#fef3c7', color: '#b45309' }}>
                <Package size={22} />
              </div>
            </div>

            <div className="card stat-card">
              <div>
                <div className="stat-label">Registered Accounts</div>
                <div className="stat-value">{stats.totalUsers}</div>
                <div className="stat-sub">Admin, Sales Person &amp; Buyers</div>
              </div>
              <div className="stat-icon-box" style={{ background: '#f3e8ff', color: '#7e22ce' }}>
                <Users size={22} />
              </div>
            </div>
          </div>
        )}

        {/* Active Data Panel */}
        <div className="card data-panel">
          <div className="data-panel-header">
            <div style={{ fontWeight: 800, fontSize: '0.98rem' }}>
              {activeTab === 'orders' && `All Customer Orders (${filteredOrders.length})`}
              {activeTab === 'users' && `User Accounts & Roles (${filteredUsers.length})`}
              {activeTab === 'products' && `Marketplace Catalog (${filteredProducts.length})`}
            </div>

            <div style={{ position: 'relative', minWidth: 250 }}>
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

          {activeTab === 'orders' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Order Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {new Date(order.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{order.user?.name || 'Customer'}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {order.user?.email}
                        </div>
                      </td>
                      <td>{order.items?.length || 0} item(s)</td>
                      <td style={{ fontWeight: 700 }}>
                        ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className={`status-badge ${order.paymentInfo?.status || 'Paid'}`}>
                          {order.paymentInfo?.status || 'Paid'}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-select"
                          style={{ minWidth: 140, padding: '6px 10px' }}
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleOrderStatusChange(order._id, e.target.value)
                          }
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                  {filteredOrders.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: 28 }}>
                        No orders matching your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Current Role</th>
                    <th>Assign Role</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const isSelf = u._id === currentAdmin?._id;
                    return (
                      <tr key={u._id}>
                        <td style={{ fontWeight: 600 }}>
                          {u.name} {isSelf && '(You)'}
                        </td>
                        <td>{u.email}</td>
                        <td>
                          <span className={`role-pill ${u.role}`}>{u.role}</span>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            style={{ minWidth: 140, padding: '6px 10px' }}
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) =>
                              handleUserRoleChange(u._id, e.target.value)
                            }
                          >
                            {USER_ROLES.map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className="btn btn-danger btn-sm"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(u._id)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Seller</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <img
                            src={p.image}
                            alt={p.name}
                            style={{
                              width: 42,
                              height: 42,
                              objectFit: 'cover',
                              borderRadius: 6,
                              border: '1px solid var(--border)',
                            }}
                          />
                          <Link to={`/products/${p._id}`} style={{ fontWeight: 600 }}>
                            {p.name}
                          </Link>
                        </div>
                      </td>
                      <td>{p.seller?.name || 'Admin'}</td>
                      <td>{p.category}</td>
                      <td style={{ fontWeight: 700 }}>
                        ₹{Number(p.price).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span className={`status-badge ${p.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <Link
                            to={`/products/edit/${p._id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            <Edit size={14} />
                          </Link>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDeleteProduct(p._id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
