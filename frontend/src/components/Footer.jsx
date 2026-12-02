import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  CreditCard,
  Truck,
  Instagram,
  Twitter,
  Linkedin,
  Youtube,
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="bk-brand" style={{ marginBottom: 12 }}>
            <div className="brand-logo-box" style={{ width: 34, height: 34 }}>
              <ShoppingBag size={17} strokeWidth={2.5} />
            </div>
            <div className="brand-text-wrap">
              <span className="brand-name" style={{ fontSize: '1.1rem' }}>
                Naresh<span>Prajapati</span>
              </span>
              <span className="brand-tag">Smart Express Store</span>
            </div>
          </div>
          <p style={{ fontSize: '0.84rem', lineHeight: 1.6, maxWidth: 330 }}>
            Combining lightning-fast product discovery with unbeatable daily
            deals across Electronics, Fashion, Home, Beauty, and Accessories.
          </p>

          <div className="social-row">
            <a href="#instagram" className="social-btn" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
              <Instagram size={16} />
            </a>
            <a href="#twitter" className="social-btn" aria-label="Twitter" onClick={(e) => e.preventDefault()}>
              <Twitter size={16} />
            </a>
            <a href="#linkedin" className="social-btn" aria-label="LinkedIn" onClick={(e) => e.preventDefault()}>
              <Linkedin size={16} />
            </a>
            <a href="#youtube" className="social-btn" aria-label="YouTube" onClick={(e) => e.preventDefault()}>
              <Youtube size={16} />
            </a>
          </div>
        </div>

        <div>
          <h4>Categories</h4>
          <ul>
            <li>
              <Link to="/?category=Electronics">Electronics &amp; Gadgets</Link>
            </li>
            <li>
              <Link to="/?category=Fashion">Fashion &amp; Footwear</Link>
            </li>
            <li>
              <Link to="/?category=Home+%26+Living">Home &amp; Kitchen</Link>
            </li>
            <li>
              <Link to="/?category=Beauty">Beauty &amp; Personal Care</Link>
            </li>
            <li>
              <Link to="/?category=Accessories">Watches &amp; Accessories</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Useful Links</h4>
          <ul>
            <li>
              <Link to="/orders">My Order History</Link>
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
            <li>
              <Link to="/login">Account Login</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Why NareshPrajapati?</h4>
          <ul>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Truck size={15} color="#0c831f" />
              Express 15-Minute Dispatch
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <CreditCard size={15} color="#eab308" />
              Verified Razorpay Payments
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={15} color="#0c831f" />
              Role-Based Access Control
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          &copy; {new Date().getFullYear()} NareshPrajapati. All rights
          reserved.
        </span>
        <span>
          Built with React.js, Node.js, Express, MongoDB, Cloudinary &amp;
          Razorpay
        </span>
      </div>
    </footer>
  );
};

export default Footer;
