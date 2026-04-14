import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./OrderDetails.css";

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await fetch(`${HOST}/api/orders/${orderId}`, {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (data.success) setOrder(data.order);
      } catch (err) {
        console.error("Failed to fetch order", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="od-loading"><div className="od-spinner" /></div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Navbar />
        <div className="od-not-found">
          <p>Order not found.</p>
          <Link to="/orderhistory" className="btn-outline">Back to Orders</Link>
        </div>
        <Footer />
      </>
    );
  }

  const items = order.cartId?.items || [];

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/orderhistory">Orders</Link> / <span>#{order._id.slice(-8)}</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Order</div>
        <div className="page-header-title">Order Details</div>
      </div>

      <div className="od-layout">
        {/* META */}
        <div className="od-card">
          <div className="od-card-header">Summary</div>
          <div className="od-meta-grid">
            <div>
              <div className="od-meta-label">Order ID</div>
              <div className="od-meta-val" style={{ wordBreak: "break-all" }}>{order._id}</div>
            </div>
            <div>
              <div className="od-meta-label">Placed On</div>
              <div className="od-meta-val">
                {new Date(order.placedAt).toLocaleDateString("en-US", {
                  year: "numeric", month: "long", day: "numeric",
                })}
              </div>
            </div>
            <div>
              <div className="od-meta-label">Status</div>
              <div className="od-meta-val" style={{
                color: order.orderStatus === "Paid" ? "var(--success)" : "var(--accent)"
              }}>
                {order.orderStatus}
              </div>
            </div>
            <div>
              <div className="od-meta-label">Total</div>
              <div className="od-meta-val od-total">NPR {Number(order.totalAmount).toFixed(2)}</div>
            </div>
          </div>
          {order.orderStatus === "Pending" && (
            <div className="od-card-footer">
              <button
                className="btn-filled od-pay-btn"
                onClick={() => navigate(`/payment/${order._id}`)}
              >
                Complete Payment
              </button>
            </div>
          )}
        </div>

        {/* ITEMS */}
        <div className="od-card">
          <div className="od-card-header">Items Ordered</div>
          {items.map((item, idx) => {
            const product = item.productId;
            const variant = item.variantId;
            const image = variant?.images?.[0];
            const subtotal = variant?.price ? (variant.price * item.quantity).toFixed(2) : "N/A";
            return (
              <div key={item._id || idx} className="od-item">
                <div className="od-item-img">
                  {image ? (
                    <img src={image} alt={product?.name || "Product"} />
                  ) : (
                    <div className="od-img-placeholder" />
                  )}
                </div>
                <div className="od-item-info">
                  <div className="od-item-name">{product?.name || "Oglepeek Product"}</div>
                  <div className="od-item-spec">Style: {product?.frameStyle || "N/A"}</div>
                  <div className="od-item-spec">Color: {variant?.frameColor || "N/A"}</div>
                  <div className="od-item-spec">Size: {variant?.size || "Standard"}</div>
                  <div className="od-item-spec">Qty: {item.quantity}</div>
                </div>
                <div className="od-item-price">NPR {subtotal}</div>
              </div>
            );
          })}
        </div>

        {/* SHIPPING */}
        <div className="od-card">
          <div className="od-card-header">Shipping Information</div>
          <div className="od-shipping">
            <div className="od-shipping-name">{order.name}</div>
            <div className="od-shipping-addr">
              {order.address}, {order.city}, {order.state} – {order.pincode}
            </div>
            <div className="od-shipping-addr">{order.country}</div>
            <div className="od-shipping-phone">📞 {order.phone}</div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default OrderDetails;
