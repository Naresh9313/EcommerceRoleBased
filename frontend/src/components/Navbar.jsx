import { useState, useEffect, useRef } from 'react';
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
  ChevronDown,
  User,
  MapPin,
  Zap,
} from 'lucide-react';
import api from '../api/axios';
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
  const { cart, wishlist, setCartDrawerOpen } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const accountRef = useRef(null);
  const locationRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(DELIVERY_CITIES[0]);

  const searchParams = new URLSearchParams(location.search);
  const currentKeyword = searchParams.get('keyword') || '';
  const currentCategory = searchParams.get('category') || 'All';

  const [searchInput, setSearchInput] = useState(currentKeyword);
  const [searchCat, setSearchCat] = useState(currentCategory);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setSearchInput(currentKeyword);
    setSearchCat(currentCategory);
  }, [currentKeyword, currentCategory]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
      if (locationRef.current && !locationRef.current.contains(e.target)) {
        setLocationOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', {
          params: { keyword: trimmed, limit: 5 },
        });
        setSuggestions(data.products || []);
      } catch {
        setSuggestions([]);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const handleLogout = () => {
    logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setShowSuggestions(false);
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
    <header className="np-header">
      <div className="np-top-bar">
        <span>
          ⚡ Express Delivery in {selectedCity.eta} &bull; Up to 45% Off Flash
          Deals &bull; Free Shipping Above ₹499
        </span>
        <span className="np-top-bar-right">
          NareshPrajapati Smart Store &bull; Verified Razorpay Checkout
        </span>
      </div>

      <div className="np-header-main">
        <Link to="/" className="np-brand" onClick={() => setMenuOpen(false)}>
          <div className="np-logo-mark">
            <ShoppingBag size={19} strokeWidth={2.5} />
          </div>
          <div className="brand-text-wrap">
            <span className="np-brand-name">
              Naresh<span>Prajapati</span>
            </span>
            <span className="np-brand-sub">Smart Express Store</span>
          </div>
        </Link>

        {/* Interactive Location Selector */}
        <div className="bk-location-wrap" ref={locationRef}>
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
                Select Delivery City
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

        {/* Search Bar with Live Autocomplete Thumbnails */}
        <div className="np-search-wrap" ref={searchRef}>
          <form className="np-search-bar" onSubmit={handleSearchSubmit}>
            <select
              className="np-search-select"
              aria-label="Category filter"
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
              className="np-search-input"
              placeholder='Search "headphones", "sneakers", "smartwatch"...'
              value={searchInput}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setShowSuggestions(true);
              }}
            />
            <button
              type="submit"
              className="np-search-btn"
              aria-label="Search products"
            >
              <Search size={18} strokeWidth={2.4} />
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="np-autocomplete">
              {suggestions.map((item) => (
                <div
                  key={item._id}
                  className="np-ac-item"
                  onClick={() => {
                    setShowSuggestions(false);
                    navigate(`/products/${item._id}`);
                  }}
                >
                  <img src={item.image} alt={item.name} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.84rem',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.name}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                      {item.brand || item.category}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '0.86rem', color: 'var(--emerald)' }}>
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <div className={`np-nav-right ${menuOpen ? 'open' : ''}`}>
          <Link
            to="/wishlist"
            className="np-icon-btn"
            onClick={() => setMenuOpen(false)}
          >
            <Heart size={16} color="#e11d48" />
            <span>Wishlist</span>
            {wishlist.length > 0 && (
              <span className="np-badge">{wishlist.length}</span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="np-dropdown-wrap" ref={accountRef}>
              <button
                type="button"
                className="np-icon-btn"
                onClick={() => setAccountOpen((prev) => !prev)}
              >
                <User size={16} />
                <span>{user.name.split(' ')[0]}</span>
                <span className={`role-pill ${user.role}`}>{user.role}</span>
                <ChevronDown size={14} />
              </button>

              {accountOpen && (
                <div className="np-dropdown-menu">
                  <div
                    style={{
                      padding: '8px 10px',
                      borderBottom: '1px solid var(--border)',
                      marginBottom: 6,
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                      {user.name}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-subtle)' }}>
                      {user.email}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="np-dropdown-item"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('/orders');
                    }}
                  >
                    <Package size={15} />
                    My Orders
                  </button>

                  {canManageProducts && (
                    <>
                      <button
                        type="button"
                        className="np-dropdown-item"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate('/seller/dashboard');
                        }}
                      >
                        <LayoutDashboard size={15} />
                        Seller Hub
                      </button>
                      <button
                        type="button"
                        className="np-dropdown-item"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate('/products/new');
                        }}
                      >
                        <PlusCircle size={15} />
                        Add Product
                      </button>
                    </>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      className="np-dropdown-item"
                      onClick={() => {
                        setAccountOpen(false);
                        navigate('/admin/dashboard');
                      }}
                    >
                      <Shield size={15} />
                      Admin Panel
                    </button>
                  )}

                  <button
                    type="button"
                    className="np-dropdown-item"
                    style={{ color: 'var(--rose)' }}
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="np-icon-btn"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-navy btn-sm"
                onClick={() => setMenuOpen(false)}
              >
                Sign Up
              </Link>
            </>
          )}

          <button
            type="button"
            className="bk-cart-pill"
            onClick={() => {
              setMenuOpen(false);
              setCartDrawerOpen(true);
            }}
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
          </button>
        </div>
      </div>

      <div className="np-subnav">
        <div className="np-subnav-group">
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
                className={`np-cat-pill ${isActive ? 'active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            );
          })}
        </div>

        <div className="np-subnav-group">
          {isAuthenticated && (
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `np-cat-pill ${isActive ? 'active' : ''}`
              }
            >
              <Package size={13} />
              My Orders
            </NavLink>
          )}
          {canManageProducts && (
            <>
              <NavLink
                to="/products/new"
                className={({ isActive }) =>
                  `np-cat-pill role-pill-link ${isActive ? 'active' : ''}`
                }
              >
                <PlusCircle size={13} />
                Add Product
              </NavLink>
              <NavLink
                to="/seller/dashboard"
                className={({ isActive }) =>
                  `np-cat-pill role-pill-link ${isActive ? 'active' : ''}`
                }
              >
                <LayoutDashboard size={13} />
                Seller Hub
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `np-cat-pill role-pill-link ${isActive ? 'active' : ''}`
              }
            >
              <Shield size={13} />
              Admin Panel
            </NavLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
