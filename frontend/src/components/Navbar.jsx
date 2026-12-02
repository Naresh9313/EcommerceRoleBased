import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cart, wishlist } = useStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const canManageProducts =
    user?.role === 'admin' || user?.role === 'salesperson';
  const isAdmin = user?.role === 'admin';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <ShoppingBag size={24} />
          <span>ShopRole</span>
        </Link>

        <button
          className="mobile-menu-btn"
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <div className={`nav-collapse ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links">
            <NavLink
              to="/"
              end
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Browse Shop
            </NavLink>

            {isAuthenticated && (
              <NavLink
                to="/orders"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Package size={16} />
                My Orders
              </NavLink>
            )}

            {canManageProducts && (
              <>
                <NavLink
                  to="/products/new"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  <PlusCircle size={16} />
                  Add Product
                </NavLink>
                <NavLink
                  to="/seller/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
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
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                <Shield size={16} />
                Admin Panel
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to="/wishlist"
                  className="icon-badge-btn"
                  onClick={() => setMenuOpen(false)}
                >
                  <Heart size={17} />
                  <span>Wishlist</span>
                  {wishlist.length > 0 && (
                    <span className="badge-count">{wishlist.length}</span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  className="icon-badge-btn"
                  onClick={() => setMenuOpen(false)}
                >
                  <ShoppingCart size={17} />
                  <span>Cart</span>
                  {cart.totalItems > 0 && (
                    <span className="badge-count">{cart.totalItems}</span>
                  )}
                </Link>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    paddingLeft: '6px',
                  }}
                >
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                    {user.name}
                  </span>
                  <span className={`role-pill ${user.role}`}>{user.role}</span>
                  <button
                    onClick={handleLogout}
                    className="btn btn-secondary btn-sm"
                    title="Logout"
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
