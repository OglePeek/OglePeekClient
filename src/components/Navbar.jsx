import React, { useContext, useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { AuthContext } from "../context/AuthContext";
import LoginModal from "../pages/Login/Login";
import "./Navbar.css";

const Navbar = () => {
  const { isAuth, Authdata, setisAuth, setAuthData } = useContext(AuthContext);
  const { cart } = useSelector((state) => state.CartReducer);
  const { wishlist } = useSelector((state) => state.wishlistReducer);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Frosted-glass on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll(); // run once on mount in case page loads mid-scroll
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      const HOST = process.env.REACT_APP_HOST;
      await fetch(`${HOST}/api/auth/logout`, { method: "POST", credentials: "include" });
    } catch (err) {
      console.error("Logout error:", err);
    }
    setisAuth(false);
    setAuthData(null);
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const handleAnchorNav = (e, id) => {
    if (location.pathname === "/") {
      e.preventDefault();
      setMenuOpen(false);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Backdrop to close menu when clicking outside */}
      {menuOpen && (
        <div className="nav-backdrop" onClick={() => setMenuOpen(false)} />
      )}

      <nav className={`navbar${scrolled ? " scrolled" : ""}${menuOpen ? " menu-open" : ""}`}>

        {/* ── LEFT: page links ── */}
        <ul className="nav-links">
          <li>
            <Link to="/products" className={isActive("/products") ? "active" : ""} onClick={() => setMenuOpen(false)}>
              Collection
            </Link>
          </li>
          <li>
            <Link to="/products" onClick={() => setMenuOpen(false)}>Lookbook</Link>
          </li>
          <li>
            <a href="/#stores" onClick={(e) => handleAnchorNav(e, "stores")}>Stores</a>
          </li>
        </ul>

        {/* ── CENTRE: wordmark (absolutely centered via grid) ── */}
        <Link to="/" className="nav-logo">
          <span className="nav-logo-ogle">Ogle</span>
          <span className="nav-logo-peek">peek</span>
        </Link>

        {/* ── RIGHT: actions ── */}
        <div className="nav-right">
          {isAuth ? (
            <>
              {/* Profile dropdown — greeting is the trigger */}
              <div className="nav-profile">
                <button className="nav-profile-trigger">
                  Hi, {Authdata?.firstName}
                  <span className="nav-profile-caret" aria-hidden="true">▾</span>
                </button>
                <div className="nav-profile-dropdown">
                  <div className="nav-profile-name">{Authdata?.firstName}</div>
                  <button className="nav-dropdown-item" onClick={() => navigate("/orderhistory")}>
                    My Orders
                  </button>
                  <button className="nav-dropdown-item nav-btn--wishlist" onClick={() => navigate("/wishlist")}>
                    Wishlist
                    {wishlist.length > 0 && <span className="nav-dropdown-count">{wishlist.length}</span>}
                  </button>
                  <button className="nav-dropdown-item" onClick={() => navigate("/cart")}>
                    Bag
                    {cart.length > 0 && <span className="nav-dropdown-count">{cart.length}</span>}
                  </button>
                  <div className="nav-dropdown-divider" />
                  <button className="nav-dropdown-item nav-dropdown-item--out" onClick={handleLogout}>
                    Sign Out
                  </button>
                </div>
              </div>

              {/* Bag stays visible at top level for quick access */}
              <button className="nav-btn nav-btn--icon" onClick={() => navigate("/cart")}>
                Bag
                {cart.length > 0 && (
                  <sup className="nav-count">{cart.length}</sup>
                )}
              </button>
            </>
          ) : (
            <>
              {/* Hidden on mobile — Sign In is accessible via the drawer instead */}
              <span className="nav-signin-desktop"><LoginModal /></span>
              <button className="nav-btn nav-btn--icon" onClick={() => navigate("/cart")}>
                Bag
                {cart.length > 0 && (
                  <sup className="nav-count">{cart.length}</sup>
                )}
              </button>
            </>
          )}

          {/* Hamburger — mobile only */}
          <button
            className={`hamburger${menuOpen ? " open" : ""}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

        {/* ── MOBILE DRAWER ── */}
        <div className={`nav-drawer${menuOpen ? " open" : ""}`}>
          <ul className="nav-drawer-links">
            <li>
              <Link to="/products" className={isActive("/products") ? "active" : ""} onClick={() => setMenuOpen(false)}>
                Collection
              </Link>
            </li>
            <li>
              <Link to="/products" onClick={() => setMenuOpen(false)}>Lookbook</Link>
            </li>
            <li>
              <a href="/#stores" onClick={(e) => handleAnchorNav(e, "stores")}>Stores</a>
            </li>
            {isAuth && (
              <li>
                <Link to="/orderhistory" onClick={() => setMenuOpen(false)}>Orders</Link>
              </li>
            )}
          </ul>

          {/* Auth actions inside drawer */}
          <div className="nav-drawer-actions">
            {isAuth ? (
              <>
                <button className="nav-drawer-btn" onClick={() => { setMenuOpen(false); navigate("/wishlist"); }}>
                  Wishlist {wishlist.length > 0 && `(${wishlist.length})`}
                </button>
                <button className="nav-drawer-btn" onClick={() => { setMenuOpen(false); navigate("/cart"); }}>
                  Bag {cart.length > 0 && `(${cart.length})`}
                </button>
                <button className="nav-drawer-btn nav-drawer-btn--out" onClick={handleLogout}>
                  Sign Out
                </button>
              </>
            ) : (
              /* Render directly — LoginModal has its own button, no nesting needed */
              <div className="nav-drawer-signin" onClick={() => setMenuOpen(false)}>
                <LoginModal />
              </div>
            )}
          </div>
        </div>

      </nav>
    </>
  );
};

export default Navbar;
