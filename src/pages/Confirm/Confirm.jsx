import React, { useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./Confirm.css";

const Confirm = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/orderhistory");
    }, 4000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <>
      <Navbar />
      <div className="confirm-page">
        <div className="confirm-check">✓</div>
        <div className="confirm-eyebrow">Order Confirmed</div>
        <h1 className="confirm-title">Your order has been placed successfully.</h1>
        <p className="confirm-sub">
          You'll receive a confirmation shortly. Redirecting to your orders…
        </p>
        <div className="confirm-actions">
          <Link to="/orderhistory" className="btn-filled">View Orders</Link>
          <Link to="/products" className="btn-outline">Continue Shopping</Link>
        </div>
        <div className="confirm-progress">
          <div className="confirm-progress-bar" />
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Confirm;
