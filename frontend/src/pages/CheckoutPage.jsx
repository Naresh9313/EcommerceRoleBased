import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  ShieldCheck,
  Check,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, refreshStore } = useStore();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Address, 2: Summary, 3: Payment, 4: Confirmation
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });
  const [processing, setProcessing] = useState(false);

  const handleAddressContinue = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handleRazorpayPayment = async () => {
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
          color: '#4f46e5',
        },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payment/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              shippingAddress,
            });
            setConfirmedOrder(verifyRes.data.order);
            await refreshStore();
            toast.success('Payment verified! Order placed successfully.');
            setStep(4);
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

  if (step === 4 && confirmedOrder) {
    return (
      <div className="card empty-state" style={{ maxWidth: 620, margin: '24px auto' }}>
        <CheckCircle2
          size={54}
          color="#059669"
          style={{ margin: '0 auto 14px' }}
        />
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 8 }}>
          Order Confirmed!
        </h1>
        <p style={{ marginBottom: 18 }}>
          Thank you for shopping with <strong>NareshPrajapati</strong>. Your
          Razorpay payment has been verified and your order is being processed.
        </p>
        <div
          style={{
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 16,
            textAlign: 'left',
            fontSize: '0.86rem',
            marginBottom: 20,
          }}
        >
          <div>
            <strong>Order ID:</strong> #{confirmedOrder._id.slice(-8).toUpperCase()}
          </div>
          <div>
            <strong>Payment ID:</strong> {confirmedOrder.paymentInfo?.razorpayPaymentId}
          </div>
          <div>
            <strong>Total Paid:</strong> ₹{Number(confirmedOrder.totalAmount).toLocaleString('en-IN')}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate('/orders')}
          >
            View My Orders
          </button>
          <Link to="/" className="btn btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="card empty-state">
        <h3>Nothing to checkout</h3>
        <p>Your NareshPrajapati shopping bag is currently empty.</p>
        <Link to="/" className="btn btn-primary">
          Return to Store
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* 4-Step Checkout Stepper */}
      <div className="stepper">
        {[
          { num: 1, label: 'Delivery Address' },
          { num: 2, label: 'Order Summary' },
          { num: 3, label: 'Payment Method' },
          { num: 4, label: 'Confirmation' },
        ].map((s, idx) => (
          <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              className={`step-item ${
                step === s.num ? 'active' : step > s.num ? 'done' : ''
              }`}
            >
              <span className="step-num">
                {step > s.num ? <Check size={13} /> : s.num}
              </span>
              <span>{s.label}</span>
            </div>
            {idx < 3 && <div className="step-line" />}
          </div>
        ))}
      </div>

      <div className="two-col-layout">
        {/* Step 1: Delivery Address */}
        {step === 1 && (
          <form
            onSubmit={handleAddressContinue}
            className="card"
            style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}
          >
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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

            <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
              Continue to Order Summary
              <ArrowRight size={17} />
            </button>
          </form>
        )}

        {/* Step 2: Order Summary */}
        {step === 2 && (
          <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
              2. Review Order Summary
            </h2>

            <div
              style={{
                padding: 14,
                borderRadius: 10,
                background: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                fontSize: '0.88rem',
              }}
            >
              <div style={{ fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={15} color="#4f46e5" />
                Shipping To:
              </div>
              <div>
                <strong>{shippingAddress.fullName}</strong> &bull; {shippingAddress.phone}
              </div>
              <div style={{ color: 'var(--text-muted)' }}>
                {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state} - {shippingAddress.postalCode}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {cart.items.map(({ product, quantity }) => (
                <div
                  key={product._id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    paddingBottom: 10,
                    borderBottom: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <img
                      src={product.image}
                      alt={product.name}
                      style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8 }}
                    />
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{product.name}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Qty: {quantity} × ₹{Number(product.price).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                  <strong>₹{(product.price * quantity).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(1)}
              >
                <ArrowLeft size={16} />
                Edit Address
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => setStep(3)}
              >
                Continue to Payment
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Payment Method */}
        {step === 3 && (
          <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2 style={{ fontSize: '1.18rem', fontWeight: 800 }}>
              3. Payment Method
            </h2>

            <div
              style={{
                padding: 16,
                borderRadius: 10,
                border: '2px solid var(--accent)',
                background: 'var(--accent-soft)',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--navy)' }}>
                Razorpay Secure Checkout (Test Mode)
              </div>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Pay via Test UPI, Cards, or NetBanking. Your payment signature
                is verified cryptographically on the server before creating the
                order.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setStep(2)}
                disabled={processing}
              >
                <ArrowLeft size={16} />
                Back
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={processing}
                onClick={handleRazorpayPayment}
              >
                <CreditCard size={18} />
                {processing
                  ? 'Opening Razorpay...'
                  : `Pay ₹${Number(cart.subtotal).toLocaleString('en-IN')} with Razorpay`}
              </button>
            </div>

            <p
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
              }}
            >
              <ShieldCheck size={16} color="#059669" />
              Cart clears automatically only after verified payment success.
            </p>
          </div>
        )}

        {/* Right Persistent Price Breakdown */}
        <div className="card" style={{ padding: 22 }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 14 }}>
            Order Summary ({cart.totalItems})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {cart.items.map(({ product, quantity }) => (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 10,
                  fontSize: '0.86rem',
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: 8,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{product.name}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                    Qty: {quantity}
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
              marginTop: 14,
              fontSize: '0.88rem',
              color: 'var(--emerald)',
              fontWeight: 600,
            }}
          >
            <span>Shipping</span>
            <span>FREE</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 12,
              paddingTop: 12,
              borderTop: '1px dashed var(--border-strong)',
              fontSize: '1.15rem',
              fontWeight: 800,
            }}
          >
            <span>Total Payable</span>
            <span style={{ color: 'var(--accent)' }}>
              ₹{Number(cart.subtotal).toLocaleString('en-IN')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
