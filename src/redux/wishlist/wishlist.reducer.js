import { ADD_TO_WISHLIST, REMOVE_FROM_WISHLIST, RESET, LOAD_WISHLIST } from "./wishlist.types";

const initialState = { loading: false, error: false, wishlist: [] };

export const wishlistReducer = (state = initialState, { type, payload }) => {
  switch (type) {
    case ADD_TO_WISHLIST: {
      const exists = state.wishlist.find(
        (i) => i.productId === payload.productId && i.variantId === payload.variantId
      );
      if (exists) return state;
      return { ...state, wishlist: [...state.wishlist, { ...payload }] };
    }
    case REMOVE_FROM_WISHLIST: {
      const { productId, variantId } = payload;
      return {
        ...state,
        wishlist: state.wishlist.filter(
          (i) => !(i.productId === productId && i.variantId === variantId)
        ),
      };
    }
    case RESET:
      return { ...state, wishlist: [] };
    case LOAD_WISHLIST:
      return { ...state, wishlist: payload };
    default:
      return state;
  }
};
