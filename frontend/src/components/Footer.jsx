import { Link } from 'react-router-dom';
import { ShoppingBag, ShieldCheck, CreditCard, Truck } from 'lucide-react';

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <button type="button" className="back-to-top-bar" onClick={scrollToTop}>
        Back to top
      </button>
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <div className="amz-brand" style={{ padding: 0, marginBottom: 12 }}>
              <div className="brand-logo-box" style={{ width: 32, height: 32 }}>
                <ShoppingBag size={17} strokeWidth={2.5} />
              </div>
              <div className="brand-text-wrap">
                <span className="brand-name" style={{ fontSize: '1.08rem' }}>
                  NareshPrajapati<span>.in</span>
                </span>
                <span className="brand-tag">Official Marketplace</span>
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', lineHeight: 1.6, maxWidth: 320 }}>
              Shop millions of possibilities from verified sellers with fast
              shipping, NP Assured quality checks, and Razorpay verified
              checkout.
            </p>
          </div>

          <div>
            <h4>Shop by Category</h4>
            <ul>
              <li>
                <Link to="/?category=Electronics">Electronics &amp; Audio</Link>
              </li>
              <li>
                <Link to="/?category=Fashion">Fashion &amp; Sneakers</Link>
              </li>
              <li>
                <Link to="/?category=Accessories">Watches &amp; Backpacks</Link>
              </li>
              <li>
                <Link to="/?category=Home+%26+Living">Home &amp; Kitchen</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Your Account &amp; Orders</h4>
            <ul>
              <li>
                <Link to="/orders">Your Orders</Link>
              </li>
              <li>
                <Link to="/wishlist">Your Wishlist</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Cart</Link>
              </li>
              <li>
                <Link to="/register">Sell on NareshPrajapati</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4>Trust &amp; Payments</h4>
            <ul>
              <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShieldCheck size={15} color="#4ade80" />
                100% Backend Enforced RBAC
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CreditCard size={15} color="#febd69" />
                Razorpay Verified Payments
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Truck size={15} color="#38bdf8" />
                Express Delivery Across India
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} NareshPrajapati.in &mdash; Built with
          React.js, Node.js, Express, MongoDB, Cloudinary &amp; Razorpay
        </div>
      </footer>
    </>
  );
};

export default Footer;
