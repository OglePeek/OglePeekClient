import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { store } from "./redux/store";
import AuthProvider from "./context/AuthContext";
import App from "./App";
import "./styles/globals.css";

const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <Provider store={store}>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: '"Helvetica Neue", Arial, sans-serif',
              fontSize: "12px",
              letterSpacing: "0.05em",
              background: "#1a1917",
              color: "#f7f5f0",
              borderRadius: "0",
              padding: "14px 20px",
            },
            success: {
              iconTheme: { primary: "#2d6a4f", secondary: "#f7f5f0" },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </Provider>
);
