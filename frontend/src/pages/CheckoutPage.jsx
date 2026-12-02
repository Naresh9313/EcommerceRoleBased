import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, ShieldCheck, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, refreshStore } = useStore();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });
  const [processing, setProcessing] = useState(false);

  const handlePayment = async (e) => {
    e.preventDefault();

    if (cart.items.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }

    if (typeof window.Razorpay === 'undefined') {
      toast.error(
        'Razorpay checkout script failed to load. Please refresh the page.'
      );
      return;
    }

    setProcessing(true);
    try {
      const { data } = await api.post('/payment/create-order');

      const options = {
        key: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'NareshPrajapati',
        description: `Order for ${cart.totalItems} item(s)`,
        order_id: data.order.id,
        prefill: {
          name: shippingAddress.fullName,
          email: user?.email || '',
          contact: shippingAddress.phone,
        },
        theme: {
          color: '#2563eb',
        },
        handler: async (response) => {
          try {
            await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              shippingAddress,
            });
            await refreshStore();
            toast.success('Payment verified! Order placed successfully.');
            navigate('/orders');
          } catch (verifyError) {
            toast.error(
              verifyError.response?.data?.message ||
                'Payment verification failed.'
            );
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast('Payment cancelled.');
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        setProcessing(false);
        toast.error(
          response.error?.description || 'Razorpay test payment failed.'
        );
      });
      rzp.open();
    } catch (error) {
      setProcessing(false);
      toast.error(
        error.response?.data?.message || 'Unable to initiate Razorpay checkout.'
      );
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="card empty-state">
        <h3>Nothing to checkout</h3>
        <p>Your NareshPrajapati cart is currently empty.</p>
        <Link to="/" className="btn btn-primary">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="stepper">
        <div className="step-item done">
          <span className="step-num">
            <Check size={14} />
          </span>
          <span>Shopping Cart</span>
        </div>
        <div className="step-line" />
        <div className="step-item active">
          <span className="step-num">2</span>
          <span>Shipping &amp; Razorpay</span>
        </div>
        <div className="step-line" />
        <div className="step-item">
          <span className="step-num">3</span>
          <span>Order Confirmed</span>
        </div>
      </div>

      <h1 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 20 }}>
        Secure Checkout (Razorpay Test Mode)
      </h1>

      <div className="two-col-layout">
        <form
          onSubmit={handlePayment}
          className="card"
          style={{
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <h2 style={{ fontSize: '1.12rem', fontWeight: 700 }}>
            1. Delivery Address
          </h2>

          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              required
              value={shippingAddress.fullName}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  fullName: e.target.value,
                })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Street Address</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="House / Flat No, Street, Landmark"
              value={shippingAddress.address}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  address: e.target.value,
                })
              }
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
            }}
          >
            <div className="form-group">
              <label className="form-label">City</label>
              <input
                type="text"
                className="form-input"
                required
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    city: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">State</label>
              <input
                type="text"
                className="form-input"
                required
                value={shippingAddress.state}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    state: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
            }}
          >
            <div className="form-group">
              <label className="form-label">Postal Code</label>
              <input
                type="text"
                className="form-input"
                required
                value={shippingAddress.postalCode}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    postalCode: e.target.value,
                  })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                className="form-input"
                required
                placeholder="9876543210"
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress({
                    ...shippingAddress,
                    phone: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={processing}
            style={{ marginTop: 8, padding: '12px 18px', fontSize: '0.96rem' }}
          >
            <CreditCard size={18} />
            {processing
              ? 'Opening Razorpay...'
              : `Pay ₹${Number(cart.subtotal).toLocaleString('en-IN')} with Razorpay`}
          </button>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <ShieldCheck size={16} color="#16a34a" />
            Payment signature is cryptographically verified on the backend
            before saving your order.
          </p>
        </form>

        <div className="card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 14 }}>
            Order Summary ({cart.totalItems})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.9rem',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 10,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{product.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    Qty: {quantity} × ₹{Number(product.price).toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ fontWeight: 700 }}>
                  ₹{(product.price * quantity).toLocaleString('en-IN')}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 16,
              fontSize: '1.15rem',
              fontWeight: 800,
            }}
          >
            <span>Total Payable</span>
            <span style={{ color: 'var(--primary)' }}>
              ₹{Number(cart.subtotal).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
