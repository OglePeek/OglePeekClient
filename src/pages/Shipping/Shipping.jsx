import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import "./Shipping.css";

const Shipping = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const totalAmount = location.state?.totalAmount;
  const { cart } = useSelector((s) => s.CartReducer);

  const init = JSON.parse(localStorage.getItem("shippingData")) || {
    first_name: "", last_name: "", phone: "", email: "",
    address: "", pincode: "", city: "", country: "Nepal", state: "", gender: "",
    totalAmount: totalAmount || 0,
  };

  const [userData, setUserData] = useState(init);
  const [errors, setErrors] = useState({});

  const validate = (name, value) => {
    switch (name) {
      case "first_name": return value.length < 1 ? "Required" : "";
      case "last_name": return value.length < 1 ? "Required" : "";
      case "phone": return value.length !== 10 ? "Must be 10 digits" : "";
      case "email": return (!value.includes("@") || !value.includes(".")) ? "Enter valid email" : "";
      case "address": return value.length < 1 ? "Required" : "";
      case "pincode": return value.length !== 6 ? "Must be 6 digits" : "";
      case "city": return value.length < 1 ? "Required" : "";
      case "country": return value.length < 1 ? "Required" : "";
      case "state": return value.length < 1 ? "Required" : "";
      default: return "";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...userData, [name]: value };
    setUserData(updated);
    localStorage.setItem("shippingData", JSON.stringify(updated));
    setErrors((prev) => ({ ...prev, [name]: validate(name, value) }));
  };

  const isValid =
    userData.first_name.length >= 1 &&
    userData.last_name.length >= 1 &&
    userData.phone.length === 10 &&
    userData.email.includes("@") && userData.email.includes(".") &&
    userData.address.length >= 1 &&
    userData.pincode.length === 6 &&
    userData.city.length >= 1 &&
    userData.country.length >= 1 &&
    userData.gender.length >= 1 &&
    userData.state.length >= 1;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <Link to="/cart">Cart</Link> / <span>Shipping</span>
      </div>

      <div className="shipping-layout">
        {/* FORM */}
        <div className="shipping-form-col">
          <div className="shipping-section-title">Shipping Address</div>

          <div className="form-grid form-grid--2">
            <div className="form-group">
              <label>First Name *</label>
              <input name="first_name" type="text" value={userData.first_name} onChange={handleChange} placeholder="Jane" />
              {errors.first_name && <div className="form-err">{errors.first_name}</div>}
            </div>
            <div className="form-group">
              <label>Last Name *</label>
              <input name="last_name" type="text" value={userData.last_name} onChange={handleChange} placeholder="Doe" />
              {errors.last_name && <div className="form-err">{errors.last_name}</div>}
            </div>
          </div>

          <div className="form-group">
            <label>Gender *</label>
            <div className="radio-group">
              {["Male", "Female", "Other"].map((g) => (
                <label key={g} className="radio-option">
                  <input
                    type="radio"
                    name="gender"
                    value={g}
                    checked={userData.gender === g}
                    onChange={handleChange}
                    style={{ width: "auto" }}
                  />
                  <span>{g}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-grid form-grid--2">
            <div className="form-group">
              <label>Phone *</label>
              <input name="phone" type="number" value={userData.phone} onChange={handleChange} placeholder="9800000000" />
              {errors.phone && <div className="form-err">{errors.phone}</div>}
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input name="email" type="email" value={userData.email} onChange={handleChange} placeholder="jane@example.com" />
              {errors.email && <div className="form-err">{errors.email}</div>}
            </div>
          </div>

          <div className="form-grid form-grid--2">
            <div className="form-group">
              <label>Address Line 1 *</label>
              <input name="address" type="text" value={userData.address} onChange={handleChange} placeholder="123 Main St" />
              {errors.address && <div className="form-err">{errors.address}</div>}
            </div>
            <div className="form-group">
              <label>Address Line 2</label>
              <input type="text" placeholder="Apt, suite, etc." />
            </div>
          </div>

          <div className="form-grid form-grid--3">
            <div className="form-group">
              <label>Postal Code *</label>
              <input name="pincode" type="text" value={userData.pincode} onChange={handleChange} placeholder="110001" />
              {errors.pincode && <div className="form-err">{errors.pincode}</div>}
            </div>
            <div className="form-group">
              <label>City *</label>
              <input name="city" type="text" value={userData.city} onChange={handleChange} placeholder="Kathmandu" />
              {errors.city && <div className="form-err">{errors.city}</div>}
            </div>
            <div className="form-group">
              <label>State *</label>
              <input name="state" type="text" value={userData.state} onChange={handleChange} placeholder="Bagmati" />
              {errors.state && <div className="form-err">{errors.state}</div>}
            </div>
          </div>

          <div className="form-group">
            <label>Country *</label>
            <input name="country" type="text" value={userData.country} onChange={handleChange} placeholder="Nepal" />
            {errors.country && <div className="form-err">{errors.country}</div>}
          </div>

          <div className="shipping-actions">
            <button
              className={`btn-filled shipping-continue ${!isValid ? "disabled" : ""}`}
              disabled={!isValid}
              onClick={() => isValid && navigate("/checkout", { state: { userData } })}
            >
              Continue to Review
            </button>
          </div>
        </div>

        {/* ORDER SUMMARY */}
        <div className="shipping-summary">
          <div className="shipping-summary-title">Order Summary</div>
          {cart.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="shipping-summary-item">
              <div className="shipping-summary-img">
                {item.image && <img src={item.image} alt={item.name} />}
              </div>
              <div className="shipping-summary-details">
                <div className="shipping-summary-name">{item.name}</div>
                <div className="shipping-summary-meta">
                  {item.frameColor} · Qty {item.quantity}
                </div>
              </div>
              <div className="shipping-summary-price">
                NPR {(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
          <div className="shipping-summary-total">
            <span>Total</span>
            <span>NPR {totalAmount?.toFixed(2) || subtotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Shipping;
