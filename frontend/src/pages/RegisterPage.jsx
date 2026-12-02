import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ShoppingBag, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const createdUser = await register(formData);
      toast.success('Welcome to NareshPrajapati!');
      if (createdUser.role === 'salesperson') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card auth-split">
      <div className="auth-banner">
        <div>
          <div className="np-brand" style={{ marginBottom: 20 }}>
            <div className="np-logo-mark">
              <ShoppingBag size={20} strokeWidth={2.5} />
            </div>
            <div className="brand-text-wrap">
              <span className="np-brand-name">
                Naresh<span>Prajapati</span>
              </span>
              <span className="np-brand-sub">Smart Express Store</span>
            </div>
          </div>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, marginBottom: 10 }}>
            Join NareshPrajapati Today
          </h2>
          <p style={{ color: '#374151', fontSize: '0.92rem', lineHeight: 1.6 }}>
            Create a customer account to shop curated deals, or sign up as a
            Sales Person to publish and manage your own products.
          </p>
        </div>

        <div
          style={{
            marginTop: 28,
            padding: 14,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.65)',
            fontSize: '0.82rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <Sparkles size={20} color="#0c831f" />
          <span>Instant access to wishlist, cart &amp; Razorpay checkout.</span>
        </div>
      </div>

      <div className="auth-form-panel">
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">
          Choose your role and get started in seconds.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 15 }}
        >
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              required
              placeholder="Naresh Prajapati"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="you@example.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password (min 6 characters)</label>
            <input
              type="password"
              className="form-input"
              minLength={6}
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Account Role</label>
            <select
              className="form-select"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="user">User (Customer / Buyer)</option>
              <option value="salesperson">Sales Person (Seller)</option>
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            <UserPlus size={17} />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p
          style={{
            marginTop: 16,
            fontSize: '0.88rem',
            color: 'var(--text-muted)',
            textAlign: 'center',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
