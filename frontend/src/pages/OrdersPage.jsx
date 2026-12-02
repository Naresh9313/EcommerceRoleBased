import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/my-orders');
        setOrders(data.orders || []);
      } catch (error) {
        toast.error('Failed to load your order history.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) return <LoadingSpinner text="Loading your orders..." />;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 16,
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>
            Your Orders ({orders.length})
          </h1>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Track shipments, inspect verified Razorpay payments, and review past
            purchases.
          </p>
        </div>
        <Link to="/" className="btn btn-amz-yellow btn-sm">
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="card empty-state">
          <Package
            size={42}
            color="#94a3b8"
            style={{ margin: '0 auto 12px' }}
          />
          <h3>No orders placed yet</h3>
          <p>Complete a Razorpay test checkout to see your orders here.</p>
          <Link to="/" className="btn btn-primary">
            Explore NareshPrajapati Deals
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {orders.map((order) => (
            <div key={order._id} className="card" style={{ overflow: 'hidden' }}>
              <div
                style={{
                  background: 'var(--surface-alt)',
                  padding: '12px 18px',
                  borderBottom: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 12,
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                      ORDER PLACED
                    </div>
                    <div style={{ fontWeight: 700 }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                      TOTAL
                    </div>
                    <div style={{ fontWeight: 700 }}>
                      ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                      SHIP TO
                    </div>
                    <div style={{ fontWeight: 700 }}>
                      {order.shippingAddress?.fullName} ({order.shippingAddress?.city})
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontWeight: 700 }}>
                    #{order._id.slice(-8).toUpperCase()}
                  </span>
                  <span className={`status-badge ${order.paymentInfo?.status || 'Paid'}`}>
                    <CheckCircle2 size={12} style={{ marginRight: 4 }} />
                    {order.paymentInfo?.status || 'Paid'}
                  </span>
                  <span className={`status-badge ${order.orderStatus}`}>
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <img
                        src={item.image}
                        alt={item.name}
                        style={{
                          width: 60,
                          height: 60,
                          objectFit: 'cover',
                          borderRadius: 8,
                          border: '1px solid var(--border)',
                        }}
                      />
                      <div>
                        <Link
                          to={`/products/${item.product}`}
                          style={{ fontWeight: 700, fontSize: '0.94rem' }}
                        >
                          {item.name}
                        </Link>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          Qty: {item.quantity} × ₹
                          {Number(item.price).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 800 }}>
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
