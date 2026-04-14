import axios from "axios";
import toast from "react-hot-toast";
import {
  ADD_TO_CART,
  REMOVE_FROM_CART,
  INCREMENT,
  DECREMENT,
  RESET,
  applyCoupon,
} from "./actionType";

export const clearCart = () => ({ type: RESET });
export const cartReset  = () => ({ type: RESET });

// ── Add to cart ───────────────────────────────────────────────────────────────
// NON-OPTIMISTIC: dispatches only after the backend confirms.
// Returns { success: bool } so callers can conditionally run follow-up logic
// (e.g. Wishlist removing the item only if the add actually succeeded).

export const addToCart = (item) => async (dispatch) => {
  const HOST = process.env.REACT_APP_HOST;
  try {
    await axios.post(
      `${HOST}/api/cart/`,
      { productId: item.productId, variantId: item.variantId, quantity: item.quantity || 1 },
      { withCredentials: true }
    );
    dispatch({ type: ADD_TO_CART, payload: item });
    toast.success(`${item.name || "Item"} added to bag`);
    return { success: true };
  } catch (err) {
    // Show the server's stock error message if present, else a fallback
    const message = err.response?.data?.message || "Failed to add item to bag";
    toast.error(message);
    return { success: false };
  }
};

// ── Remove from cart ─────────────────────────────────────────────────────────
// Optimistic — removing never risks over-stocking, so instant UI is fine.

export const removeFromCart = (productId, variantId) => async (dispatch) => {
  dispatch({ type: REMOVE_FROM_CART, payload: { productId, variantId } });
  try {
    const HOST = process.env.REACT_APP_HOST;
    await axios.delete(`${HOST}/api/cart/`, {
      data: { productId, variantId },
      withCredentials: true,
    });
  } catch (err) {
    console.error("Failed to remove item from cart", err);
  }
};

// ── Increment ─────────────────────────────────────────────────────────────────
// NON-OPTIMISTIC: backend now validates against inStock, so we wait for
// confirmation before updating the local count.

export const increment = (productId, variantId) => async (dispatch) => {
  const HOST = process.env.REACT_APP_HOST;
  try {
    await axios.post(
      `${HOST}/api/cart/`,
      { productId, variantId, quantity: 1 },
      { withCredentials: true }
    );
    dispatch({ type: INCREMENT, payload: { productId, variantId } });
  } catch (err) {
    const message = err.response?.data?.message || "Cannot add more of this item";
    toast.error(message);
  }
};

// ── Decrement ─────────────────────────────────────────────────────────────────
// Optimistic — decreasing quantity never violates stock constraints.

export const decrement = (productId, variantId) => async (dispatch) => {
  dispatch({ type: DECREMENT, payload: { productId, variantId } });
  try {
    const HOST = process.env.REACT_APP_HOST;
    await axios.post(
      `${HOST}/api/cart/`,
      { productId, variantId, quantity: -1 },
      { withCredentials: true }
    );
  } catch (err) {
    console.error("Failed to update quantity", err);
  }
};

// ── Load cart from backend ────────────────────────────────────────────────────

export const loadCartFromBackend = () => async (dispatch) => {
  try {
    const HOST = process.env.REACT_APP_HOST;
    const res   = await axios.get(`${HOST}/api/cart`, { withCredentials: true });
    const items = res.data?.items || [];
    items.forEach((item) => {
      dispatch({
        type: ADD_TO_CART,
        payload: {
          productId:   item.productId,
          variantId:   item.variantId,
          quantity:    item.quantity,
          name:        item.name,
          price:       item.price,
          image:       item.image,
          frameColor:  item.frameColor,
          frameStyle:  item.frameStyle,
          material:    item.material,
          lens:        item.lens,
          frameType:   item.frameType,
          description: item.description,
        },
      });
    });
  } catch (err) {
    console.error("Failed to load cart from backend", err);
  }
};

// ── Coupon ────────────────────────────────────────────────────────────────────

export const coupon = (couponCode) => (dispatch) => {
  const discounts = {
    MASAI40: 40, MASAI30: 30, MASAI90: 90, MASAI20: 20, MASAI70: 70,
  };
  dispatch({ type: applyCoupon, payload: discounts[couponCode] || 0 });
};
