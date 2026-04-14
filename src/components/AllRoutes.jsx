import React, { useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { PrivateRoute } from "./PrivateRoute";

import Home from "../pages/Home/Home";
import Products from "../pages/Products/Products";
import SingleProduct from "../pages/SingleProduct/SingleProduct";
import Cart from "../pages/Cart/Cart";
import Shipping from "../pages/Shipping/Shipping";
import Checkout from "../pages/Checkout/Checkout";
import Payment from "../pages/Payment/Payment";
import PaymentSuccess from "../pages/Payment/PaymentSuccess";
import PaymentFailure from "../pages/Payment/PaymentFailure";
import Confirm from "../pages/Confirm/Confirm";
import OrderHistory from "../pages/OrderHistory/OrderHistory";
import OrderDetails from "../pages/OrderHistory/OrderDetails";
import Wishlist from "../pages/Wishlist/Wishlist";

const AllRoutes = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<SingleProduct />} />
      <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
      <Route path="/shipping" element={<PrivateRoute><Shipping /></PrivateRoute>} />
      <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
      <Route path="/payment/:orderId" element={<PrivateRoute><Payment /></PrivateRoute>} />
      <Route path="/payment-success" element={<PaymentSuccess />} />
      <Route path="/payment-failure" element={<PrivateRoute><PaymentFailure /></PrivateRoute>} />
      <Route path="/confirm" element={<PrivateRoute><Confirm /></PrivateRoute>} />
      <Route path="/orderhistory" element={<PrivateRoute><OrderHistory /></PrivateRoute>} />
      <Route path="/orders/:orderId" element={<OrderDetails />} />
      <Route path="/wishlist" element={<PrivateRoute><Wishlist /></PrivateRoute>} />
    </Routes>
  );
};

export default AllRoutes;
