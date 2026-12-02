import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  PlusCircle,
  LayoutDashboard,
  Shield,
  LogOut,
  Menu,
  X,
  Search,
  MapPin,
  Zap,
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
  const [searchCat, setSearchCat] = useState(currentCategory);

  useEffect(() => {
    setSearchInput(currentKeyword);
    setSearchCat(currentCategory);
  }, [currentKeyword, currentCategory]);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(
      location.pathname === '/' ? location.search : ''
    );
    if (searchInput.trim()) {
      params.set('keyword', searchInput.trim());
    } else {
      params.delete('keyword');
    }
    if (searchCat && searchCat !== 'All') {
      params.set('category', searchCat);
    } else {
      params.delete('category');
    }
    const qs = params.toString();
    navigate(qs ? `/?${qs}` : '/');
    setMenuOpen(false);
  };

  const handleCategoryClick = (cat) => {
    const params = new URLSearchParams(
      location.pathname === '/' ? location.search : ''
    );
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
    <header className="amz-header">
      <div className="amz-header-top">
        <Link to="/" className="amz-brand" onClick={() => setMenuOpen(false)}>
          <div className="brand-logo-box">
            <ShoppingBag size={19} strokeWidth={2.5} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-name">
              NareshPrajapati<span>.in</span>
            </span>
            <span className="brand-tag">India&apos;s Smart Marketplace</span>
          </div>
        </Link>

        <div className="amz-deliver-pill" title="Free Express Shipping across India">
          <MapPin size={17} color="#febd69" />
          <div>
            <span className="line1">Deliver to India</span>
            <span className="line2">Fast Express</span>
          </div>
        </div>

        <form className="amz-search-bar" onSubmit={handleSearchSubmit}>
          <select
            className="amz-search-select"
            aria-label="Search category"
            value={searchCat}
            onChange={(e) => setSearchCat(e.target.value)}
          >
            {QUICK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="amz-search-input"
            placeholder="Search NareshPrajapati.in for smartphones, sneakers, watches..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button
            type="submit"
            className="amz-search-btn"
            aria-label="Search products"
          >
            <Search size={20} strokeWidth={2.5} />
          </button>
        </form>

        <button
          className="mobile-menu-btn"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`amz-nav-right ${menuOpen ? 'open' : ''}`}>
          {isAuthenticated ? (
            <>
              <div className="amz-nav-box" style={{ cursor: 'default' }}>
                <span className="top-line">Hello, {user.name.split(' ')[0]}</span>
                <span className="bottom-line">
                  Account <span className={`role-pill ${user.role}`}>{user.role}</span>
                </span>
              </div>

              <Link
                to="/orders"
                className="amz-nav-box"
                onClick={() => setMenuOpen(false)}
              >
                <span className="top-line">Returns</span>
                <span className="bottom-line">&amp; Orders</span>
              </Link>

              <Link
                to="/wishlist"
                className="amz-nav-box"
                onClick={() => setMenuOpen(false)}
              >
                <span className="top-line">Saved ({wishlist.length})</span>
                <span className="bottom-line">
                  <Heart size={14} color="#febd69" /> Wishlist
                </span>
              </Link>

              <Link
                to="/cart"
                className="amz-cart-btn"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingCart size={26} />
                <span className="amz-cart-count">{cart.totalItems}</span>
                <span>Cart</span>
              </Link>

              <button
                onClick={handleLogout}
                className="amz-nav-box"
                style={{ background: 'transparent', border: 'none' }}
                title="Sign Out"
              >
                <span className="top-line">Session</span>
                <span className="bottom-line">
                  <LogOut size={14} /> Logout
                </span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="amz-nav-box"
                onClick={() => setMenuOpen(false)}
              >
                <span className="top-line">Hello, Sign in</span>
                <span className="bottom-line">Account &amp; Roles</span>
              </Link>

              <Link
                to="/register"
                className="amz-nav-box"
                onClick={() => setMenuOpen(false)}
              >
                <span className="top-line">New Customer?</span>
                <span className="bottom-line" style={{ color: '#febd69' }}>
                  Register Free
                </span>
              </Link>

              <Link
                to="/cart"
                className="amz-cart-btn"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingCart size={26} />
                <span className="amz-cart-count">{cart.totalItems}</span>
                <span>Cart</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Sub-Nav Bar (Amazon + Flipkart Deals & Role Controls) */}
      <div className="amz-subnav">
        <div className="amz-subnav-inner">
          <div className="amz-subnav-links">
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
                  className={`amz-sub-link ${isActive ? 'active' : ''}`}
                  onClick={() => handleCategoryClick(cat)}
                >
                  {cat === 'All' ? 'All Deals' : cat}
                </button>
              );
            })}
          </div>

          <div className="amz-subnav-links">
            {canManageProducts && (
              <>
                <NavLink
                  to="/products/new"
                  className={({ isActive }) =>
                    `amz-sub-link role-highlight ${isActive ? 'active' : ''}`
                  }
                >
                  <PlusCircle size={14} />
                  Add Product
                </NavLink>
                <NavLink
                  to="/seller/dashboard"
                  className={({ isActive }) =>
                    `amz-sub-link role-highlight ${isActive ? 'active' : ''}`
                  }
                >
                  <LayoutDashboard size={14} />
                  Seller Hub
                </NavLink>
              </>
            )}

            {isAdmin && (
              <NavLink
                to="/admin/dashboard"
                className={({ isActive }) =>
                  `amz-sub-link role-highlight ${isActive ? 'active' : ''}`
                }
              >
                <Shield size={14} />
                Admin Panel
              </NavLink>
            )}

            <span
              className="amz-sub-link"
              style={{ color: '#febd69', cursor: 'default' }}
            >
              <Zap size={14} />
              Great Indian Deals Live
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
