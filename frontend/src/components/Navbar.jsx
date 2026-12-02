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
  MapPin,
  ChevronDown,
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

const DELIVERY_CITIES = [
  { city: 'Ahmedabad, 380001', eta: '15 mins' },
  { city: 'Mumbai, 400001', eta: '18 mins' },
  { city: 'Delhi NCR, 110001', eta: '15 mins' },
  { city: 'Bengaluru, 560001', eta: '12 mins' },
  { city: 'Surat, 395003', eta: '20 mins' },
];

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, wishlist } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(DELIVERY_CITIES[0]);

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
    <header className="bk-header">
      <div className="bk-top-ribbon">
        ⚡ Express Delivery in {selectedCity.eta} &bull; Up to 45% Off Flash
        Deals on <strong>NareshPrajapati</strong> &bull; Free Delivery Above
        ₹499
      </div>

      <div className="bk-header-main">
        <Link to="/" className="bk-brand" onClick={() => setMenuOpen(false)}>
          <div className="brand-logo-box">
            <ShoppingBag size={20} strokeWidth={2.5} />
          </div>
          <div className="brand-text-wrap">
            <span className="brand-name">
              Naresh<span>Prajapati</span>
            </span>
            <span className="brand-tag">Smart Express Store</span>
          </div>
        </Link>

        {/* Interactive Blinkit-Style Location Selector */}
        <div className="bk-location-wrap">
          <button
            type="button"
            className="bk-location-btn"
            onClick={() => setLocationOpen((prev) => !prev)}
          >
            <span className="eta">
              <Zap size={12} fill="#eab308" color="#111827" />
              Delivery in {selectedCity.eta}
            </span>
            <span className="city">
              <MapPin size={12} />
              {selectedCity.city}
              <ChevronDown size={13} />
            </span>
          </button>

          {locationOpen && (
            <div className="bk-location-dropdown">
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  padding: '4px 8px 6px',
                }}
              >
                Choose Delivery Location
              </div>
              {DELIVERY_CITIES.map((loc) => (
                <button
                  key={loc.city}
                  type="button"
                  className={`bk-location-option ${
                    selectedCity.city === loc.city ? 'active' : ''
                  }`}
                  onClick={() => {
                    setSelectedCity(loc);
                    setLocationOpen(false);
                  }}
                >
                  <span>{loc.city}</span>
                  <span>{loc.eta}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Blinkit Clean Search Bar */}
        <form className="bk-search-bar" onSubmit={handleSearchSubmit}>
          <select
            className="bk-search-select"
            aria-label="Search category"
            value={searchCat}
            onChange={(e) => setSearchCat(e.target.value)}
          >
            {QUICK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Items' : cat}
              </option>
            ))}
          </select>
          <input
            type="text"
            className="bk-search-input"
            placeholder='Search "headphones", "sneakers", "smartwatch"...'
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button
            type="submit"
            className="bk-search-btn"
            aria-label="Search products"
          >
            <Search size={18} strokeWidth={2.5} />
          </button>
        </form>

        <button
          className="mobile-menu-btn"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <div className={`bk-nav-right ${menuOpen ? 'open' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link
                to="/orders"
                className="bk-nav-pill"
                onClick={() => setMenuOpen(false)}
              >
                <Package size={15} />
                My Orders
              </Link>

              <Link
                to="/wishlist"
                className="bk-nav-pill"
                onClick={() => setMenuOpen(false)}
              >
                <Heart size={15} color="#f43f5e" />
                Wishlist ({wishlist.length})
              </Link>

              <div
                className="bk-nav-pill"
                style={{ cursor: 'default', gap: 7 }}
              >
                <span>{user.name.split(' ')[0]}</span>
                <span className={`role-pill ${user.role}`}>{user.role}</span>
              </div>

              <Link
                to="/cart"
                className="bk-cart-btn"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingCart size={18} />
                {cart.totalItems > 0 ? (
                  <span>
                    {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'}{' '}
                    &bull; ₹{Number(cart.subtotal).toLocaleString('en-IN')}
                  </span>
                ) : (
                  <span>My Cart</span>
                )}
              </Link>

              <button
                onClick={handleLogout}
                className="bk-nav-pill"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="bk-nav-pill"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-yellow btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Sign Up
              </Link>
              <Link
                to="/cart"
                className="bk-cart-btn"
                onClick={() => setMenuOpen(false)}
              >
                <ShoppingCart size={18} />
                <span>My Cart</span>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Category & Role Sub-Navbar */}
      <div className="bk-subnav">
        <div className="bk-subnav-links">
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
                className={`bk-sub-chip ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>

        <div className="bk-subnav-links">
          {canManageProducts && (
            <>
              <NavLink
                to="/products/new"
                className={({ isActive }) =>
                  `bk-sub-chip role-chip ${isActive ? 'active' : ''}`
                }
              >
                <PlusCircle size={14} />
                Add Product
              </NavLink>
              <NavLink
                to="/seller/dashboard"
                className={({ isActive }) =>
                  `bk-sub-chip role-chip ${isActive ? 'active' : ''}`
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
                `bk-sub-chip role-chip ${isActive ? 'active' : ''}`
              }
            >
              <Shield size={14} />
              Admin Panel
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
