import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShoppingBag, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      toast.success(`Welcome back, ${loggedInUser.name}!`);
      if (loggedInUser.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (loggedInUser.role === 'salesperson') {
        navigate('/seller/dashboard');
      } else {
        navigate('/');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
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
            Looks like you&apos;re back!
          </h2>
          <p style={{ color: '#374151', fontSize: '0.92rem', lineHeight: 1.6 }}>
            Sign in to access your Orders, Wishlist, Cart, Seller Hub, or Admin
            Control Panel on NareshPrajapati.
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
          <ShieldCheck size={20} color="#0c831f" />
          <span>Role-based security &amp; encrypted JWT sessions.</span>
        </div>
      </div>

      <div className="auth-form-panel">
        <h1 className="auth-title">Sign In</h1>
        <p className="auth-subtitle">
          Enter your credentials to continue to NareshPrajapati.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            <LogIn size={17} />
            {submitting ? 'Signing in...' : 'Sign In'}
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
          New to NareshPrajapati?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Create an Account
          </Link>
        </p>

        {/* <div className="demo-box">
          <p style={{ fontSize: '0.78rem', fontWeight: 700, marginBottom: 8 }}>
            Quick Fill Demo Accounts (Password: Password@123)
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoCredentials('admin@example.com')}
            >
              Admin
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoCredentials('sales@example.com')}
            >
              Sales Person
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fillDemoCredentials('user@example.com')}
            >
              Customer
            </button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default LoginPage;
