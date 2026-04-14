import { PLACED_ORDER } from "./order.types";

export const addToOrder = (product) => ({
  type: PLACED_ORDER,
  payload: product,
});
