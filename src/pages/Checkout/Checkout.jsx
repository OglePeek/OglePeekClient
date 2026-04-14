import React, { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { cartReset } from "../../redux/CartPage/action";
import { addToOrder } from "../../redux/order/order.actions";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./Checkout.css";

const Checkout = () => {
  const location = useLocation();
  const userData = location.state?.userData;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { cart, coupon } = useSelector((s) => s.CartReducer);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const currentDate = `${today.getDate().toString().padStart(2, "0")}-${(today.getMonth() + 1).toString().padStart(2, "0")}-${today.getFullYear()}`;

  useEffect(() => {
    const createOrder = async () => {
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await axios.post(`${HOST}/api/orders/`, { userData }, { withCredentials: true });
        setOrder(res.data.order);
      } catch (err) {
        console.error("Failed to create order", err);
      } finally {
        setLoading(false);
      }
    };
    if (userData) createOrder();
    else setLoading(false);
  }, [userData]);

  const handleCOD = () => {
    dispatch(addToOrder(cart));
    dispatch(cartReset());
    navigate("/confirm");
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="checkout-loading">
          <div className="checkout-spinner" />
          <p>Creating your order…</p>
        </div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="checkout-error">
          <p>Failed to create order. Please try again.</p>
          <button className="btn-outline" onClick={() => navigate("/cart")}>Back to Cart</button>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / <Link to="/shipping">Shipping</Link> / <span>Review</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Step 3 of 3</div>
        <div className="page-header-title">Review & Pay</div>
      </div>

      <div className="checkout-layout">
        <div className="checkout-main">
          {/* ORDER META */}
          <div className="checkout-card">
            <div className="checkout-card-header">Order Details</div>
            <div className="checkout-meta-grid">
              <div>
                <div className="checkout-meta-label">Order ID</div>
                <div className="checkout-meta-val">{order._id}</div>
              </div>
              <div>
                <div className="checkout-meta-label">Date</div>
                <div className="checkout-meta-val">{currentDate}</div>
              </div>
              <div>
                <div className="checkout-meta-label">Total</div>
                <div className="checkout-meta-val checkout-total-val">
                  NPR {order.totalAmount?.toFixed(2)}
                  {coupon > 0 && <span className="checkout-coupon-badge">Coupon applied</span>}
                </div>
              </div>
            </div>
          </div>

          {/* SHIPPING INFO */}
          {userData && (
            <div className="checkout-card">
              <div className="checkout-card-header">Shipping To</div>
              <div className="checkout-address">
                <p>{userData.first_name} {userData.last_name}</p>
                <p>{userData.address}, {userData.city}, {userData.state} {userData.pincode}</p>
                <p>{userData.country}</p>
                <p>{userData.phone} · {userData.email}</p>
              </div>
            </div>
          )}

          {/* ITEMS */}
          <div className="checkout-card">
            <div className="checkout-card-header">Items in this order</div>
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variantId}`} className="checkout-item">
                <div className="checkout-item-img">
                  {item.image && <img src={item.image} alt={item.name} />}
                </div>
                <div className="checkout-item-info">
                  <div className="checkout-item-name">{item.name}</div>
                  <div className="checkout-item-meta">{item.description}</div>
                  <div className="checkout-item-meta">Qty: {item.quantity < 10 ? `0${item.quantity}` : item.quantity}</div>
                  <div className="checkout-item-meta co-sold">Sold by Oglepeek</div>
                </div>
                <div className="checkout-item-price">
                  NPR {item.price?.toFixed(2)}
                  <span className="checkout-item-tax">(incl. taxes)</span>
                </div>
              </div>
            ))}
          </div>

          {/* STATUS */}
          <div className="checkout-status">
            <div className="checkout-status-dot" />
            <div>
              <div className="checkout-status-title">Payment Pending</div>
              <div className="checkout-status-sub">Complete your payment to process this order.</div>
            </div>
          </div>

          {/* PAYMENT */}
          <div className="checkout-card">
            <div className="checkout-card-header">Payment Method</div>
            <div className="checkout-pay-options">
              <button
                className="btn-filled checkout-pay-btn"
                onClick={() => navigate(`/payment/${order._id}`)}
              >
                Pay Now (Card / eSewa)
              </button>
              <button
                className="btn-outline checkout-pay-btn"
                onClick={handleCOD}
              >
                Cash on Delivery
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Checkout;
