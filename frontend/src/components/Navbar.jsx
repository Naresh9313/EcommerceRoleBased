import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  PlusCircle,
  LayoutDashboard,
  Shield,
  Package,
  LogOut,
  Menu,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const QUICK_CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Accessories',
  'Home & Living',
  'Sports',
  'Beauty',
  'Books',
];

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, wishlist } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const searchParams = new URLSearchParams(location.search);
  const currentKeyword = searchParams.get('keyword') || '';
  const currentCategory = searchParams.get('category') || 'All';
  const [searchInput, setSearchInput] = useState(currentKeyword);

  useEffect(() => {
    setSearchInput(currentKeyword);
  }, [currentKeyword]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(location.pathname === '/' ? location.search : '');
    if (searchInput.trim()) {
      params.set('keyword', searchInput.trim());
    } else {
      params.delete('keyword');
    }
    const qs = params.toString();
    navigate(qs ? `/?${qs}` : '/');
    setMenuOpen(false);
  };

  const handleCategoryClick = (cat) => {
    const params = new URLSearchParams(location.pathname === '/' ? location.search : '');
    if (cat === 'All') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    const qs = params.toString();
    navigate(qs ? `/?${qs}` : '/');
  };

  const canManageProducts =
    user?.role === 'admin' || user?.role === 'salesperson';
  const isAdmin = user?.role === 'admin';

  return (
    <>
      <div className="promo-strip">
        Welcome to <strong>NareshPrajapati</strong> Store — Free Express
        Delivery on Orders Above ₹499 &bull; 100% Verified Razorpay Test
        Checkout
      </div>

      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
            <div className="brand-logo-box">
              <ShoppingBag size={20} strokeWidth={2.5} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name">NareshPrajapati</span>
              <span className="brand-tag">Official Store</span>
            </div>
          </Link>

          <form className="header-search-form" onSubmit={handleSearchSubmit}>
            <input
              type="text"
              className="header-search-input"
              placeholder="Search NareshPrajapati for electronics, sneakers, watches..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button
              type="submit"
              className="header-search-btn"
              aria-label="Search products"
            >
              <Search size={18} />
            </button>
          </form>

          <button
            className="mobile-menu-btn"
            aria-label="Toggle navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
            <nav className="nav-links">
              {isAuthenticated && (
                <NavLink
                  to="/orders"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <Package size={16} />
                  Orders
                </NavLink>
              )}

              {canManageProducts && (
                <>
                  <NavLink
                    to="/products/new"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <PlusCircle size={16} />
                    Add Product
                  </NavLink>
                  <NavLink
                    to="/seller/dashboard"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'active' : ''}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    <LayoutDashboard size={16} />
                    Seller Hub
                  </NavLink>
                </>
              )}

              {isAdmin && (
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? 'active' : ''}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  <Shield size={16} />
                  Admin
                </NavLink>
              )}
            </nav>

            <div className="nav-actions">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/wishlist"
                    className="header-icon-btn"
                    onClick={() => setMenuOpen(false)}
                    title="Wishlist"
                  >
                    <Heart size={16} />
                    <span>Wishlist</span>
                    {wishlist.length > 0 && (
                      <span className="badge-count">{wishlist.length}</span>
                    )}
                  </Link>

                  <Link
                    to="/cart"
                    className="header-icon-btn"
                    onClick={() => setMenuOpen(false)}
                    title="Shopping Cart"
                  >
                    <ShoppingCart size={16} />
                    <span>Cart</span>
                    {cart.totalItems > 0 && (
                      <span className="badge-count">{cart.totalItems}</span>
                    )}
                  </Link>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      paddingLeft: 4,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        lineHeight: 1.15,
                      }}
                    >
                      <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                        {user.name.split(' ')[0]}
                      </span>
                      <span className={`role-pill ${user.role}`}>
                        {user.role}
                      </span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="header-icon-btn"
                      title="Logout"
                      style={{ cursor: 'pointer', padding: '8px 10px' }}
                    >
                      <LogOut size={15} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="header-icon-btn"
                    onClick={() => setMenuOpen(false)}
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn btn-accent btn-sm"
                    onClick={() => setMenuOpen(false)}
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="sub-navbar">
          <div className="sub-navbar-inner">
            {QUICK_CATEGORIES.map((cat) => {
              const isActive =
                location.pathname === '/' &&
                (cat === 'All'
                  ? !searchParams.get('category')
                  : currentCategory === cat);
              return (
                <button
                  key={cat}
                  type="button"
                  className={`sub-nav-chip ${isActive ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </header>
    </>
  );
};

export default Navbar;
