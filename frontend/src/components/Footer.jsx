import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, CreditCard, Truck } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="brand" style={{ marginBottom: 12 }}>
            <div className="brand-logo-box" style={{ width: 32, height: 32 }}>
              <ShoppingBag size={17} strokeWidth={2.5} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name" style={{ fontSize: '1.08rem' }}>
                NareshPrajapati
              </span>
              <span className="brand-tag">Official Store</span>
            </div>
          </div>
          <p style={{ fontSize: '0.84rem', lineHeight: 1.6, maxWidth: 320 }}>
            Your trusted destination for curated electronics, fashion,
            accessories, and home essentials — backed by secure Razorpay
            checkout and verified sellers.
          </p>
        </div>

        <div>
          <h4>Shop Categories</h4>
          <ul>
            <li>
              <Link to="/?category=Electronics">Electronics</Link>
            </li>
            <li>
              <Link to="/?category=Fashion">Fashion & Sneakers</Link>
            </li>
            <li>
              <Link to="/?category=Accessories">Watches & Bags</Link>
            </li>
            <li>
              <Link to="/?category=Home+%26+Living">Home & Living</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Customer Care</h4>
          <ul>
            <li>
              <Link to="/orders">Track My Orders</Link>
            </li>
            <li>
              <Link to="/wishlist">Saved Wishlist</Link>
            </li>
            <li>
              <Link to="/cart">Shopping Cart</Link>
            </li>
            <li>
              <Link to="/register">Become a Seller</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Security & Payments</h4>
          <ul>
            <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={15} color="#4ade80" />
              Role-Based Access Control
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <CreditCard size={15} color="#fbbf24" />
              Razorpay Verified Checkout
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Truck size={15} color="#38bdf8" />
              Free Express Shipping
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          &copy; {new Date().getFullYear()} NareshPrajapati. All rights
          reserved.
        </span>
        <span>Built with React, Node.js, Express, MongoDB &amp; Cloudinary</span>
      </div>
    </footer>
  );
};

export default Footer;
