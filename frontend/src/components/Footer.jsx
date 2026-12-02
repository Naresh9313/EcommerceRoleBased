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
          <div className="np-brand" style={{ marginBottom: 12 }}>
            <div
              className="np-logo-mark"
              style={{ background: '#4f46e5', width: 34, height: 34 }}
            >
              <ShoppingBag size={17} strokeWidth={2.4} />
            </div>
            <div className="brand-text-wrap">
              <span className="np-brand-name" style={{ color: '#ffffff', fontSize: '1.1rem' }}>
                Naresh<span style={{ color: '#a5b4fc' }}>Prajapati</span>
              </span>
              <span className="np-brand-sub" style={{ color: '#94a3b8' }}>
                Commerce Platform
              </span>
            </div>
          </div>
          <p style={{ fontSize: '0.84rem', lineHeight: 1.65, maxWidth: 330, color: '#94a3b8' }}>
            A next-generation role-based e-commerce platform built for curated
            shopping, verified seller workflows, Cloudinary media delivery, and
            Razorpay secure checkout.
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
          <h4>Departments</h4>
          <ul>
            <li>
              <Link to="/?category=Electronics">Electronics &amp; Audio</Link>
            </li>
            <li>
              <Link to="/?category=Fashion">Fashion &amp; Footwear</Link>
            </li>
            <li>
              <Link to="/?category=Accessories">Watches &amp; Accessories</Link>
            </li>
            <li>
              <Link to="/?category=Home+%26+Living">Home &amp; Living</Link>
            </li>
            <li>
              <Link to="/?category=Beauty">Beauty &amp; Care</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Customer &amp; Seller</h4>
          <ul>
            <li>
              <Link to="/orders">Order History</Link>
            </li>
            <li>
              <Link to="/wishlist">Saved Wishlist</Link>
            </li>
            <li>
              <Link to="/cart">Shopping Bag</Link>
            </li>
            <li>
              <Link to="/register">Sell on NareshPrajapati</Link>
            </li>
            <li>
              <Link to="/login">Account Sign In</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Platform Trust</h4>
          <ul>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldCheck size={15} color="#34d399" />
              Backend-Enforced RBAC
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <CreditCard size={15} color="#818cf8" />
              HMAC Verified Razorpay
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Truck size={15} color="#38bdf8" />
              Express Pan-India Dispatch
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          &copy; {new Date().getFullYear()} NareshPrajapati. All rights
          reserved.
        </span>
        <span>React.js &bull; Node.js &bull; Express &bull; MongoDB &bull; Cloudinary &bull; Razorpay</span>
      </div>
    </footer>
  );
};

export default Footer;
