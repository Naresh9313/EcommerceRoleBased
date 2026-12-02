import { Link, useLocation } from 'react-router-dom';
import { Home, LayoutGrid, Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const MobileBottomNav = () => {
  const location = useLocation();
  const { cart, wishlist, setCartDrawerOpen } = useStore();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <Link
        to="/"
        className={`mobile-bottom-item ${location.pathname === '/' ? 'active' : ''}`}
      >
        <Home size={19} />
        <span>Home</span>
      </Link>

      <Link
        to="/?category=Electronics"
        className={`mobile-bottom-item ${
          location.search.includes('category=') ? 'active' : ''
        }`}
      >
        <LayoutGrid size={19} />
        <span>Categories</span>
      </Link>

      <Link
        to="/wishlist"
        className={`mobile-bottom-item ${
          location.pathname === '/wishlist' ? 'active' : ''
        }`}
      >
        <Heart size={19} />
        <span>Wishlist ({wishlist.length})</span>
      </Link>

      <button
        type="button"
        className={`mobile-bottom-item ${
          location.pathname === '/cart' ? 'active' : ''
        }`}
        onClick={() => setCartDrawerOpen(true)}
      >
        <ShoppingCart size={19} />
        <span>Cart ({cart.totalItems})</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;
