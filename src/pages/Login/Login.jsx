import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AuthContext } from "../../context/AuthContext";
import { loadCartFromBackend } from "../../redux/CartPage/action";
import { loadWishlistFromLocalStorage } from "../../redux/wishlist/wishlist.actions";
import toast from "react-hot-toast";
import "./Login.css";

// ─── Tabs: "signin" | "signup" | "otp" ───────────────────────────────────────

const LoginModal = () => {
  const [open, setOpen]           = useState(false);
  const [tab, setTab]             = useState("signin"); // "signin" | "signup" | "otp"
  const [loading, setLoading]     = useState(false);
  const [showPassword, setShowPw] = useState(false);
  const [errorMsg, setErrorMsg]   = useState("");

  // Sign-in fields
  const [loginData, setLoginData] = useState({ email: "", password: "" });

  // Sign-up fields
  const [signupData, setSignupData] = useState({
    firstName: "", phone: "", email: "", password: "",
  });
  const [signupErrors, setSignupErrors] = useState({});

  // OTP state
  const [otpEmail, setOtpEmail]   = useState("");
  const [otp, setOtp]             = useState("");
  const [otpError, setOtpError]   = useState("");
  // "signup" → came from registration; "login" → account exists but unverified
  const [otpSource, setOtpSource] = useState("signup");

  const { setisAuth, setAuthData } = useContext(AuthContext);
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  const HOST = process.env.REACT_APP_HOST || "http://localhost:8000";

  // ── helpers ─────────────────────────────────────────────────────────────────

  const openModal = (startTab = "signin") => {
    setTab(startTab);
    setErrorMsg("");
    setSignupErrors({});
    setOtp("");
    setOtpError("");
    setOpen(true);
  };

  const closeModal = () => {
    setOpen(false);
    setTab("signin");
    setLoginData({ email: "", password: "" });
    setSignupData({ firstName: "", phone: "", email: "", password: "" });
    setOtp("");
    setErrorMsg("");
    setSignupErrors({});
    setOtpError("");
    setShowPw(false);
  };

  const validateSignup = () => {
    const errs = {};
    if (!signupData.firstName.trim()) errs.firstName = "Required";
    if (!signupData.phone.trim()) errs.phone = "Required";
    else if (!/^\d{10}$/.test(signupData.phone)) errs.phone = "Must be 10 digits";
    if (!signupData.email.trim()) errs.email = "Required";
    else if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/.test(signupData.email))
      errs.email = "Invalid email";
    if (!signupData.password) errs.password = "Required";
    else if (signupData.password.length < 8) errs.password = "At least 8 characters";
    return errs;
  };

  // ── Sign In ──────────────────────────────────────────────────────────────────

  const handleLogin = async () => {
    if (!loginData.email || !loginData.password) {
      setErrorMsg("Please fill in all fields");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const res = await fetch(`${HOST}/api/auth/login/email/test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(loginData),
      });
      const data = await res.json();
      if (res.ok) {
        setisAuth(true);
        setAuthData({ firstName: data.firstName, peekCoins: data.peekCoins });
        dispatch(loadCartFromBackend());
        dispatch(loadWishlistFromLocalStorage());
        toast.success(`Welcome back, ${data.firstName}!`);
        closeModal();
        navigate("/");
      } else if (res.status === 403) {
        // Account exists but email is not verified — guide user to OTP tab
        setOtpEmail(loginData.email);
        setOtpSource("login");
        setOtp("");
        setOtpError("");
        setTab("otp");
      } else if (res.status === 429) {
        setErrorMsg(data.message || "Too many attempts. Please try again later.");
      } else {
        setErrorMsg(data.message || "Invalid email or password");
      }
    } catch {
      setErrorMsg("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Sign Up ──────────────────────────────────────────────────────────────────

  const handleRegister = async () => {
    const errs = validateSignup();
    if (Object.keys(errs).length > 0) { setSignupErrors(errs); return; }

    setLoading(true);
    setSignupErrors({});
    try {
      const res = await fetch(`${HOST}/api/auth/registerTest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: signupData.firstName.trim(),
          phone: signupData.phone.trim(),
          email: signupData.email.trim(),
          password: signupData.password,
        }),
      });
      const data = await res.json();
      if (res.status === 200) {
        setOtpEmail(signupData.email.trim());
        setOtpSource("signup");
        setTab("otp");
      } else if (res.status === 409) {
        setSignupErrors({ email: "Email or phone already registered" });
      } else {
        setSignupErrors({ general: data.message || "Registration failed" });
      }
    } catch {
      setSignupErrors({ general: "Server error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  // ── OTP Verify ───────────────────────────────────────────────────────────────

  const handleVerifyOtp = async () => {
    if (!otp.trim()) { setOtpError("Please enter the OTP"); return; }
    setLoading(true);
    setOtpError("");
    try {
      const res = await fetch(`${HOST}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, otp: otp.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Account verified! Please sign in.");
        // Pre-fill the login form with the registered email for convenience
        setLoginData({ email: otpEmail, password: "" });
        setTab("signin");
        setOtp("");
      } else {
        setOtpError(data.message || "Incorrect OTP. Please try again.");
      }
    } catch {
      setOtpError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <>
      <button className="nav-btn" onClick={() => openModal("signin")}>Sign In</button>

      {open && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>

            <button className="modal-close" onClick={closeModal} aria-label="Close">×</button>

            {/* ─── SIGN IN ─── */}
            {tab === "signin" && (
              <>
                <div className="modal-header">
                  <div className="modal-eyebrow">Account</div>
                  <h2 className="modal-title">Sign In</h2>
                  <p className="modal-subtitle">Welcome back to Oglepeek</p>
                </div>

                <div className="modal-body">
                  <div className="form-group">
                    <label htmlFor="login-email">Email</label>
                    <input
                      id="login-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      value={loginData.email}
                      onChange={(e) => { setLoginData({ ...loginData, email: e.target.value }); setErrorMsg(""); }}
                      onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                      autoComplete="email"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="login-password">Password</label>
                    <div className="password-wrap">
                      <input
                        id="login-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••"
                        value={loginData.password}
                        onChange={(e) => { setLoginData({ ...loginData, password: e.target.value }); setErrorMsg(""); }}
                        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                        autoComplete="current-password"
                      />
                      <button type="button" className="toggle-pw" onClick={() => setShowPw(!showPassword)}>
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  {errorMsg && <p className="form-error">{errorMsg}</p>}

                  <button className="btn-filled login-submit" onClick={handleLogin} disabled={loading}>
                    {loading ? "Signing in…" : "Sign In"}
                  </button>

                  <p className="modal-switch">
                    Don't have an account?{" "}
                    <button className="modal-switch-btn" onClick={() => { setTab("signup"); setErrorMsg(""); }}>
                      Create one
                    </button>
                  </p>
                </div>
              </>
            )}

            {/* ─── SIGN UP ─── */}
            {tab === "signup" && (
              <>
                <div className="modal-header">
                  <div className="modal-eyebrow">Account</div>
                  <h2 className="modal-title">Create Account</h2>
                  <p className="modal-subtitle">Join Oglepeek — it only takes a minute</p>
                </div>

                <div className="modal-body">
                  <div className="form-group">
                    <label htmlFor="su-name">First Name</label>
                    <input
                      id="su-name"
                      name="firstName"
                      type="text"
                      placeholder="Your first name"
                      value={signupData.firstName}
                      onChange={(e) => { setSignupData({ ...signupData, firstName: e.target.value }); setSignupErrors({ ...signupErrors, firstName: "" }); }}
                      autoComplete="given-name"
                    />
                    {signupErrors.firstName && <p className="form-error">{signupErrors.firstName}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="su-phone">Phone (10 digits)</label>
                    <input
                      id="su-phone"
                      name="phone"
                      type="tel"
                      placeholder="9800000000"
                      value={signupData.phone}
                      onChange={(e) => { setSignupData({ ...signupData, phone: e.target.value }); setSignupErrors({ ...signupErrors, phone: "" }); }}
                      autoComplete="tel"
                    />
                    {signupErrors.phone && <p className="form-error">{signupErrors.phone}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="su-email">Email</label>
                    <input
                      id="su-email"
                      name="email"
                      type="email"
                      placeholder="your@email.com"
                      value={signupData.email}
                      onChange={(e) => { setSignupData({ ...signupData, email: e.target.value }); setSignupErrors({ ...signupErrors, email: "" }); }}
                      autoComplete="email"
                    />
                    {signupErrors.email && <p className="form-error">{signupErrors.email}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="su-password">Password</label>
                    <div className="password-wrap">
                      <input
                        id="su-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="At least 8 characters"
                        value={signupData.password}
                        onChange={(e) => { setSignupData({ ...signupData, password: e.target.value }); setSignupErrors({ ...signupErrors, password: "" }); }}
                        autoComplete="new-password"
                      />
                      <button type="button" className="toggle-pw" onClick={() => setShowPw(!showPassword)}>
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    {signupErrors.password && <p className="form-error">{signupErrors.password}</p>}
                  </div>

                  {signupErrors.general && <p className="form-error">{signupErrors.general}</p>}

                  <button className="btn-filled login-submit" onClick={handleRegister} disabled={loading}>
                    {loading ? "Creating account…" : "Create Account"}
                  </button>

                  <p className="modal-switch">
                    Already have an account?{" "}
                    <button className="modal-switch-btn" onClick={() => { setTab("signin"); setSignupErrors({}); }}>
                      Sign in
                    </button>
                  </p>
                </div>
              </>
            )}

            {/* ─── OTP VERIFICATION ─── */}
            {tab === "otp" && (
              <>
                <div className="modal-header">
                  <div className="modal-eyebrow">Verification</div>
                  <h2 className="modal-title">Enter OTP</h2>
                  <p className="modal-subtitle">
                    {otpSource === "login"
                      ? <>Your account needs email verification.<br />Enter the code sent to <strong>{otpEmail}</strong></>
                      : <>We sent a 6-digit code to<br /><strong>{otpEmail}</strong></>
                    }
                  </p>
                </div>

                <div className="modal-body">
                  <div className="form-group">
                    <label htmlFor="otp-input">One-Time Password</label>
                    <input
                      id="otp-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="_ _ _ _ _ _"
                      value={otp}
                      onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setOtpError(""); }}
                      onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
                      className="otp-input"
                      autoFocus
                    />
                  </div>

                  {otpError && <p className="form-error">{otpError}</p>}

                  <button className="btn-filled login-submit" onClick={handleVerifyOtp} disabled={loading}>
                    {loading ? "Verifying…" : "Verify & Continue"}
                  </button>

                  <p className="modal-switch">
                    {otpSource === "login" ? "Wrong account? " : "Wrong email? "}
                    <button className="modal-switch-btn" onClick={() => setTab(otpSource === "login" ? "signin" : "signup")}>
                      Go back
                    </button>
                  </p>
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </>
  );
};

export default LoginModal;
