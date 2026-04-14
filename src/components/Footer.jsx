import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  // null = all collapsed on mobile; string = which section is open
  const [openSection, setOpenSection] = useState(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) setSubscribed(true);
  };

  const toggleSection = (key) =>
    setOpenSection((prev) => (prev === key ? null : key));

  return (
    <footer>
      {/* ── Newsletter strip ── */}
      <div className="footer-newsletter">
        <div className="footer-newsletter-inner">
          <div className="footer-newsletter-copy">
            <div className="footer-newsletter-label">Stay in the know</div>
            <div className="footer-newsletter-sub">
              New drops, campaigns and exclusive offers — straight to your inbox.
            </div>
          </div>
          {subscribed ? (
            <div className="footer-newsletter-thanks">
              You're on the list. &nbsp;✦
            </div>
          ) : (
            <form className="footer-newsletter-form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="footer-newsletter-input"
              />
              <button type="submit" className="footer-newsletter-btn">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Main columns ── */}
      <div className="footer-top">

        {/* Brand — always visible, compact on mobile */}
        <div className="footer-brand">
          <div className="footer-logo">OGLEPEEK</div>
          <div className="footer-tagline">
            Handcrafted frames for those who notice the details.
            UV400 protection meets timeless form.
          </div>
          <div className="footer-socials">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="footer-social" aria-label="Instagram">Instagram</a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="footer-social" aria-label="Pinterest">Pinterest</a>
          </div>
        </div>

        {/* Shop — accordion on mobile */}
        <div className="footer-col">
          <h4
            className="footer-col-heading"
            onClick={() => toggleSection("shop")}
          >
            Shop
            <span className="footer-col-toggle" aria-hidden="true">
              {openSection === "shop" ? "−" : "+"}
            </span>
          </h4>
          <ul className={openSection === "shop" ? "open" : ""}>
            <li><Link to="/products">All Frames</Link></li>
            <li><Link to="/products?productType=sunglasses">Sunglasses</Link></li>
            <li><Link to="/products?productType=eyeglasses">Eyeglasses</Link></li>
            <li><Link to="/products">New Arrivals</Link></li>
          </ul>
        </div>

        {/* Help — accordion on mobile */}
        <div className="footer-col">
          <h4
            className="footer-col-heading"
            onClick={() => toggleSection("help")}
          >
            Help
            <span className="footer-col-toggle" aria-hidden="true">
              {openSection === "help" ? "−" : "+"}
            </span>
          </h4>
          <ul className={openSection === "help" ? "open" : ""}>
            <li><a href="/#about">About Us</a></li>
            <li><a href="/#stores">Stores</a></li>
            <li><Link to="/orderhistory">My Orders</Link></li>
            <li><a href="/#about">Contact Us</a></li>
          </ul>
        </div>

        {/* Info — accordion on mobile */}
        <div className="footer-col">
          <h4
            className="footer-col-heading"
            onClick={() => toggleSection("info")}
          >
            Info
            <span className="footer-col-toggle" aria-hidden="true">
              {openSection === "info" ? "−" : "+"}
            </span>
          </h4>
          <ul className={openSection === "info" ? "open" : ""}>
            <li><a href="/#about">Our Story</a></li>
            <li><a href="/#about">Sustainability</a></li>
            <li><a href="/#about">Careers</a></li>
            <li><a href="/#about">Press</a></li>
          </ul>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="footer-bottom">
        <span>© 2026 Oglepeek. All rights reserved.</span>
        <div className="footer-legal">
          <a href="/#about">Privacy</a>
          <span className="footer-dot">·</span>
          <a href="/#about">Terms</a>
          <span className="footer-dot">·</span>
          <a href="/#about">Cookies</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
