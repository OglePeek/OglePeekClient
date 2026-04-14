import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  removeFromCart, increment, decrement, coupon as applyCoupon,
} from "../../redux/CartPage/action";
import { AuthContext } from "../../context/AuthContext";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import RelatedProducts from "../../components/RelatedProducts";
import toast from "react-hot-toast";
import "./Cart.css";

const Cart = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { Authdata } = useContext(AuthContext);
  const { cart, coupon } = useSelector((s) => s.CartReducer);
  const [couponInput, setCouponInput] = useState("");

  const peekCoins = Authdata?.peekCoins || 0;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const discount = coupon > 0 ? Math.round(subtotal * (coupon / 100)) : 0;
  const tax = Math.round((subtotal - discount) * 0.1);
  const total = subtotal - discount + tax;

  const handleApplyCoupon = () => {
    dispatch(applyCoupon(couponInput.toUpperCase()));
    if (["MASAI40", "MASAI30", "MASAI90", "MASAI20", "MASAI70"].includes(couponInput.toUpperCase())) {
      toast.success("Coupon applied!");
    } else {
      toast.error("Invalid coupon code");
    }
  };

  const handleProceed = () => {
    navigate("/shipping", { state: { totalAmount: total } });
  };

  if (cart.length === 0) {
    return (
      <>
        <Navbar />
        <div className="cart-empty">
          <div className="cart-empty-icon">🛒</div>
          <h2>Your cart is empty</h2>
          <p>Add some frames to get started.</p>
          <Link to="/products" className="btn-filled">Browse Collection</Link>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <span>Cart</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Shopping</div>
        <div className="page-header-title">Your Cart</div>
        <div className="page-header-sub">{cart.length} {cart.length === 1 ? "item" : "items"}</div>
      </div>

      <div className="cart-layout">
        {/* ITEMS */}
        <div className="cart-items">
          {cart.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="cart-item">
              <div className="cart-item-img">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="cart-img-placeholder" />
                )}
              </div>
              <div className="cart-item-details">
                <div className="cart-item-name">{item.name}</div>
                <div className="cart-item-meta">
                  {item.frameColor && <span>{item.frameColor}</span>}
                  {item.frameStyle && <span>{item.frameStyle}</span>}
                  {item.material && <span>{item.material}</span>}
                </div>
                <div className="cart-item-price">NPR {item.price?.toFixed(2)}</div>
              </div>
              <div className="cart-item-controls">
                <div className="cart-qty">
                  <button onClick={() => dispatch(decrement(item.productId, item.variantId))}>−</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => dispatch(increment(item.productId, item.variantId))}>+</button>
                </div>
                <div className="cart-item-subtotal">
                  NPR {(item.price * item.quantity).toFixed(2)}
                </div>
                <button
                  className="cart-item-remove"
                  onClick={() => {
                    dispatch(removeFromCart(item.productId, item.variantId));
                    toast("Item removed");
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* SUMMARY */}
        <div className="cart-summary">
          <h3 className="cart-summary-title">Order Summary</h3>

          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>NPR {subtotal.toFixed(2)}</span>
          </div>

          {discount > 0 && (
            <div className="cart-summary-row cart-summary-row--discount">
              <span>Discount ({coupon}%)</span>
              <span>− NPR {discount.toFixed(2)}</span>
            </div>
          )}

          {peekCoins > 0 && (
            <div className="cart-summary-row cart-summary-row--coins">
              <span>PeekCoins balance</span>
              <span>{peekCoins} coins</span>
            </div>
          )}

          <div className="cart-summary-row">
            <span>Tax (10%)</span>
            <span>NPR {tax.toFixed(2)}</span>
          </div>

          <div className="cart-summary-divider" />

          <div className="cart-summary-row cart-summary-row--total">
            <span>Total</span>
            <span>NPR {total.toFixed(2)}</span>
          </div>

          {/* COUPON */}
          <div className="cart-coupon">
            <input
              type="text"
              placeholder="Coupon code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
            />
            <button className="btn-outline cart-coupon-btn" onClick={handleApplyCoupon}>
              Apply
            </button>
          </div>

          <button className="btn-filled cart-checkout-btn" onClick={handleProceed}>
            Proceed to Checkout
          </button>

          <Link to="/products" className="cart-continue-link">
            ← Continue shopping
          </Link>
        </div>
      </div>

      <RelatedProducts
        title="Complete the Look"
        subtitle="You might also want"
        excludeIds={cart.map((i) => i.productId)}
      />

      <Footer />
    </>
  );
};

export default Cart;
