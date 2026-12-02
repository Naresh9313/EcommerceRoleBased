import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, PlusCircle } from 'lucide-react';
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
            Admin Control Panel
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Full platform overview: sales stats, order fulfillment, user roles,
            and all products.
          </p>
        </div>
        <Link to="/products/new" className="btn btn-primary">
          <PlusCircle size={18} />
          Add Product
        </Link>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="card stat-card">
            <span className="stat-label">Total Sales Revenue</span>
            <span className="stat-value" style={{ color: 'var(--primary)' }}>
              ₹{Number(stats.totalSales || 0).toLocaleString('en-IN')}
            </span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Total Orders</span>
            <span className="stat-value">{stats.totalOrders}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Total Products</span>
            <span className="stat-value">{stats.totalProducts}</span>
          </div>
          <div className="card stat-card">
            <span className="stat-label">Registered Users</span>
            <span className="stat-value">{stats.totalUsers}</span>
          </div>
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          All Orders ({orders.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users & Roles ({users.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          All Products ({products.length})
        </button>
      </div>

      {activeTab === 'orders' && (
        <div className="card table-wrap">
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
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <div>{order.user?.name || 'Customer'}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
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
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28 }}>
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Current Role</th>
                <th>Change Role</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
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
        <div className="card table-wrap">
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
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img
                        src={p.image}
                        alt={p.name}
                        style={{
                          width: 44,
                          height: 44,
                          objectFit: 'cover',
                          borderRadius: 6,
                        }}
                      />
                      <span style={{ fontWeight: 600 }}>{p.name}</span>
                    </div>
                  </td>
                  <td>{p.seller?.name || 'Admin'}</td>
                  <td>{p.category}</td>
                  <td style={{ fontWeight: 700 }}>
                    ₹{Number(p.price).toLocaleString('en-IN')}
                  </td>
                  <td>{p.stock}</td>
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
  );
};

export default AdminDashboardPage;
