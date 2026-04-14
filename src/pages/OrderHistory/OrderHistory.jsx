import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import toast from "react-hot-toast";
import "./OrderHistory.css";

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editModal, setEditModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await fetch(`${HOST}/api/orders`, {
          method: "GET",
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setOrders(data.orders);
      } catch (err) {
        console.error("Failed to fetch orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const validOrders = orders.filter((o) => {
    if (o.orderStatus === "Pending") return o.cartId?.items?.length > 0;
    return true;
  });

  const openEdit = (order) => {
    setSelectedOrder(order);
    setEditData({
      first_name: order.name, address: order.address, city: order.city,
      state: order.state, country: order.country, pincode: order.pincode, phone: order.phone,
    });
    setEditModal(true);
  };

  const handleUpdateShipping = async () => {
    try {
      const HOST = process.env.REACT_APP_HOST;
      const res = await axios.post(`${HOST}/api/orders/`, { userData: editData }, { withCredentials: true });
      if (!res.data.success) throw new Error(res.data.message || "Update failed");
      setOrders(orders.map((o) => o._id === selectedOrder._id ? { ...o, ...editData } : o));
      setEditModal(false);
      toast.success("Shipping details updated");
    } catch (err) {
      toast.error("Error updating shipping: " + err.message);
    }
  };

  const statusColor = (status) => {
    if (status === "Paid") return "#2d6a4f";
    if (status === "Pending") return "#c8a96e";
    return "#999390";
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="orders-loading">
          <div className="orders-spinner" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <span>Orders</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Account</div>
        <div className="page-header-title">Order History</div>
        <div className="page-header-sub">{validOrders.length} {validOrders.length === 1 ? "order" : "orders"}</div>
      </div>

      <div className="orders-section section">
        {validOrders.length === 0 ? (
          <div className="orders-empty">
            <p>No orders yet.</p>
            <Link to="/products" className="btn-filled">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {validOrders.map((order) => {
              const firstItem = order.cartId?.items?.[0];
              const variant = firstItem?.variantId;
              const product = firstItem?.productId;
              const image = variant?.images?.[0];
              return (
                <div key={order._id} className="order-card">
                  <div className="order-card-img">
                    <Link to={`/orders/${order._id}`}>
                      {image ? (
                        <img src={image} alt={product?.name || "Product"} />
                      ) : (
                        <div className="order-img-placeholder" />
                      )}
                    </Link>
                  </div>
                  <div className="order-card-info">
                    <div className="order-card-name">
                      {product?.name || "Oglepeek Product"}
                    </div>
                    <div className="order-card-id">Order #{order._id}</div>
                    <div className="order-card-date">
                      Placed {new Date(order.placedAt).toLocaleDateString("en-US", {
                        year: "numeric", month: "long", day: "numeric",
                      })}
                    </div>
                    <div
                      className="order-card-status"
                      style={{ color: statusColor(order.orderStatus) }}
                    >
                      {order.orderStatus}
                    </div>
                    {order.orderStatus === "Pending" && (
                      <button
                        className="btn-filled order-pay-btn"
                        onClick={() => navigate(`/payment/${order._id}`)}
                      >
                        Complete Payment
                      </button>
                    )}
                  </div>
                  <div className="order-card-right">
                    <div className="order-card-total">
                      NPR {Number(order.totalAmount).toFixed(2)}
                    </div>
                    <div className="order-card-shipping">
                      <div className="order-shipping-line">
                        {order.name} · {order.address}, {order.city}
                      </div>
                      <div className="order-shipping-line">{order.state}, {order.country} - {order.pincode}</div>
                      <div className="order-shipping-line">📞 {order.phone}</div>
                    </div>
                    <div className="order-card-actions">
                      <Link to={`/orders/${order._id}`} className="order-action-link">View details</Link>
                      <button className="order-action-link" onClick={() => openEdit(order)}>
                        Edit shipping
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* EDIT SHIPPING MODAL */}
      {editModal && (
        <div className="modal-overlay" onClick={() => setEditModal(false)}>
          <div className="modal-content order-edit-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setEditModal(false)}>×</button>
            <div className="modal-eyebrow">Edit</div>
            <h2 className="modal-title">Shipping Details</h2>
            <div className="order-edit-form">
              {["first_name", "address", "city", "state", "country", "pincode", "phone"].map((field) => (
                <div key={field} className="form-group">
                  <label>{field.replace("_", " ")}</label>
                  <input
                    type="text"
                    value={editData[field] || ""}
                    onChange={(e) => setEditData((prev) => ({ ...prev, [field]: e.target.value }))}
                  />
                </div>
              ))}
              <div className="order-edit-actions">
                <button className="btn-filled" onClick={handleUpdateShipping}>Save Changes</button>
                <button className="btn-outline" onClick={() => setEditModal(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default OrderHistory;
