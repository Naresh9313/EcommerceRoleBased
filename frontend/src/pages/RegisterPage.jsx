import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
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
      toast.success('Account created successfully!');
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
    <div className="card auth-wrapper">
      <h1 className="auth-title">Create Account</h1>
      <p className="auth-subtitle">
        Register as a shopper or a sales person to list your products.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
      >
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            className="form-input"
            required
            placeholder="Jane Doe"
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
            placeholder="jane@example.com"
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
          {submitting ? 'Creating Account...' : 'Register'}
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
        <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Sign In
        </Link>
      </p>
    </div>
  );
};

export default RegisterPage;
