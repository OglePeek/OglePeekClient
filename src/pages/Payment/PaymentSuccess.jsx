import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import "./Payment.css";

const PaymentSuccess = () => {
  const searchParams = new URLSearchParams(window.location.search);
  const orderId = searchParams.get("orderId");

  return (
    <>
      <Navbar />
      <div className="payment-result payment-result--success">
        <div className="payment-result-icon">✓</div>
        <h2>Payment Successful</h2>
        <p>Thank you for your order.</p>
        {orderId && <p className="payment-order-id">Order ID: <strong>{orderId}</strong></p>}
        <div className="payment-result-actions">
          <Link to="/orderhistory" className="btn-filled">View Orders</Link>
          <Link to="/products" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </>
  );
};

export default PaymentSuccess;
