import { ADD_TO_CART, REMOVE_FROM_CART, INCREMENT, DECREMENT, RESET, applyCoupon } from "./actionType";

const initialState = {
  loading: false,
  error: false,
  cart: [],
  coupon: 0,
};

export const CartReducer = (state = initialState, { type, payload }) => {
  switch (type) {
    case applyCoupon:
      return { ...state, coupon: payload };

    case ADD_TO_CART: {
      const exists = state.cart.find(
        (i) => i.productId === payload.productId && i.variantId === payload.variantId
      );
      if (exists) return state;
      return { ...state, cart: [...state.cart, { ...payload }] };
    }

    case REMOVE_FROM_CART: {
      const { productId, variantId } = payload;
      return {
        ...state,
        cart: state.cart.filter((i) => !(i.productId === productId && i.variantId === variantId)),
      };
    }

    case INCREMENT: {
      const { productId, variantId } = payload;
      return {
        ...state,
        cart: state.cart.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity: i.quantity + 1 }
            : i
        ),
      };
    }

    case DECREMENT: {
      const { productId, variantId } = payload;
      return {
        ...state,
        cart: state.cart
          .map((i) =>
            i.productId === productId && i.variantId === variantId
              ? { ...i, quantity: i.quantity - 1 }
              : i
          )
          .filter((i) => i.quantity > 0),
      };
    }

    case RESET:
      return { ...state, cart: [] };

    default:
      return state;
  }
};
