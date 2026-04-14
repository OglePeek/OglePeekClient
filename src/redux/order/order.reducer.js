import { PLACED_ORDER } from "./order.types";

const initialState = { loading: false, error: false, order: [] };

export const orderReducer = (state = initialState, { type, payload }) => {
  switch (type) {
    case PLACED_ORDER:
      return { ...state, order: [...state.order, payload] };
    default:
      return state;
  }
};
