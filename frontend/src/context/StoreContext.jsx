import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const StoreContext = createContext(null);

const RECENT_STORAGE_KEY = 'np_recently_viewed';

export const StoreProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState({ items: [], totalItems: 0, subtotal: 0 });
  const [wishlist, setWishlist] = useState([]);
  const [storeLoading, setStoreLoading] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      const saved = localStorage.getItem(RECENT_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const refreshStore = useCallback(async () => {
    if (!isAuthenticated) {
      setCart({ items: [], totalItems: 0, subtotal: 0 });
      setWishlist([]);
      return;
    }
    setStoreLoading(true);
    try {
      const [cartRes, wishRes] = await Promise.all([
        api.get('/cart'),
        api.get('/wishlist'),
      ]);
      setCart(cartRes.data.cart);
      setWishlist(wishRes.data.products || []);
    } catch (error) {
      console.error('Failed to load cart/wishlist:', error);
    } finally {
      setStoreLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const trackRecentlyViewed = useCallback((product) => {
    if (!product || !product._id) return;
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item._id !== product._id);
      const updated = [product, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota issues
      }
      return updated;
    });
  }, []);

  const addToCart = async (productId, quantity = 1, openDrawer = false) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to add items to your cart.');
      return false;
    }
    try {
      const { data } = await api.post('/cart', { productId, quantity });
      setCart(data.cart);
      toast.success('Added to your bag');
      if (openDrawer) setCartDrawerOpen(true);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not add to cart');
      return false;
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    try {
      const { data } = await api.put(`/cart/${productId}`, { quantity });
      setCart(data.cart);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update quantity');
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const { data } = await api.delete(`/cart/${productId}`);
      setCart(data.cart);
      toast.success('Removed from cart');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const { data } = await api.delete('/cart');
      setCart(data.cart);
    } catch (error) {
      console.error(error);
    }
  };

  const toggleWishlist = async (productId) => {
    if (!isAuthenticated) {
      toast.error('Please sign in to save items to your wishlist.');
      return;
    }
    try {
      const { data } = await api.post('/wishlist/toggle', { productId });
      setWishlist(data.products || []);
      toast.success(data.added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Wishlist update failed');
    }
  };

  const isInWishlist = (productId) =>
    wishlist.some((item) => item._id === productId);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        storeLoading,
        cartDrawerOpen,
        setCartDrawerOpen,
        recentlyViewed,
        trackRecentlyViewed,
        refreshStore,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
