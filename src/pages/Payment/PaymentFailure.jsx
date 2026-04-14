import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";

const PaymentFailure = () => {
  return (
    <>
      <Navbar />
      <div className="payment-result payment-result--failure">
        <div className="payment-result-icon payment-result-icon--fail">✕</div>
        <h2>Payment Failed</h2>
        <p>We couldn't complete your payment.</p>
        <p>Please try again or choose a different payment method.</p>
        <div className="payment-result-actions">
          <Link to="/orderhistory" className="btn-filled">View Orders</Link>
          <Link to="/products" className="btn-outline">Continue Shopping</Link>
        </div>
      </div>
    </>
  );
};

export default PaymentFailure;
