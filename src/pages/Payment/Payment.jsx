import React, { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import toast from "react-hot-toast";
import "./Payment.css";

const Payment = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [cardDetails, setCardDetails] = useState({ card: "", date: "", cvv: "", name: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCardDetails((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleCardPayment = async () => {
    const { card, date, cvv, name } = cardDetails;
    if (card.length !== 16 || !date.includes("/") || cvv.length !== 3 || name === "") {
      setError("Please enter valid card details");
      return;
    }
    setLoading(true);
    try {
      const HOST = process.env.REACT_APP_HOST;
      await axios.post(`${HOST}/api/payment/card`, { orderId });
      toast.success("Payment successful!");
      navigate("/confirm");
    } catch (err) {
      toast.error("Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEsewaRedirect = async () => {
    setLoading(true);
    try {
      const HOST = process.env.REACT_APP_HOST;
      const response = await axios.post(`${HOST}/api/payment/pay/esewa/${orderId}`, {}, {
        withCredentials: true,
        responseType: "text",
      });
      const html = response.data;
      const newWindow = window.open("", "_self");
      if (newWindow) {
        newWindow.document.open();
        newWindow.document.write(html);
        newWindow.document.close();
      }
    } catch (err) {
      toast.error("Failed to initiate eSewa payment.");
      console.error("eSewa error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <span>Payment</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Final Step</div>
        <div className="page-header-title">Complete Payment</div>
      </div>

      <div className="payment-layout">
        {/* METHOD SELECTOR */}
        <div className="payment-methods">
          <button
            className={`payment-method-btn ${paymentMethod === "card" ? "active" : ""}`}
            onClick={() => setPaymentMethod("card")}
          >
            <span className="payment-method-icon">💳</span>
            <span>Pay by Card</span>
          </button>
          <button
            className={`payment-method-btn ${paymentMethod === "esewa" ? "active" : ""}`}
            onClick={() => setPaymentMethod("esewa")}
          >
            <span className="payment-method-icon">📱</span>
            <span>Pay with eSewa</span>
          </button>
        </div>

        {/* CARD FORM */}
        {paymentMethod === "card" && (
          <div className="payment-card-form">
            <div className="payment-form-title">Card Details</div>

            <div className="form-group">
              <label>Card Number</label>
              <input
                name="card"
                type="text"
                placeholder="1234 5678 9012 3456"
                maxLength={16}
                value={cardDetails.card}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label>Expiry</label>
                <input
                  name="date"
                  type="text"
                  placeholder="MM/YY"
                  value={cardDetails.date}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input
                  name="cvv"
                  type="password"
                  placeholder="•••"
                  maxLength={3}
                  value={cardDetails.cvv}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Cardholder Name</label>
              <input
                name="name"
                type="text"
                placeholder="Jane Doe"
                value={cardDetails.name}
                onChange={handleInputChange}
              />
            </div>

            {error && <p className="payment-error">{error}</p>}

            <button
              className="btn-filled payment-submit"
              onClick={handleCardPayment}
              disabled={loading}
            >
              {loading ? "Processing…" : "Pay Now"}
            </button>

            <p className="payment-secure">
              🔒 Your payment is secured with 256-bit SSL encryption.
            </p>
          </div>
        )}

        {/* ESEWA */}
        {paymentMethod === "esewa" && (
          <div className="payment-esewa">
            <div className="payment-form-title">eSewa Payment</div>
            <p className="payment-esewa-desc">
              You will be securely redirected to eSewa to complete your payment.
              Once confirmed, you'll be returned to Oglepeek.
            </p>
            <button
              className="btn-filled payment-submit payment-submit--esewa"
              onClick={handleEsewaRedirect}
              disabled={loading}
            >
              {loading ? "Redirecting…" : "Continue to eSewa"}
            </button>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default Payment;
