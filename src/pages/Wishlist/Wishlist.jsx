import React from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { removeFromWishlist } from "../../redux/wishlist/wishlist.actions";
import { addToCart } from "../../redux/CartPage/action";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import RelatedProducts from "../../components/RelatedProducts";
import toast from "react-hot-toast";
import "./Wishlist.css";

const Wishlist = () => {
  const dispatch = useDispatch();
  const { wishlist } = useSelector((s) => s.wishlistReducer);
  const { cart } = useSelector((s) => s.CartReducer);

  const handleRemove = (productId, variantId) => {
    dispatch(removeFromWishlist({ productId, variantId }));
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    localStorage.setItem(
      "wishlist",
      JSON.stringify(stored.filter((i) => !(i.productId === productId && i.variantId === variantId)))
    );
    toast("Removed from wishlist");
  };

  const handleAddToCart = async (item) => {
    const cartItem = { ...item, quantity: 1 };
    const exists = cart.find(
      (c) => c.productId === item.productId && c.variantId === item.variantId
    );
    if (!exists) {
      // Wait for backend confirmation before removing from wishlist.
      // If stock is insufficient, addToCart shows an error toast and returns
      // { success: false } — in that case we keep the item in the wishlist.
      const result = await dispatch(addToCart(cartItem));
      if (result?.success) {
        dispatch(removeFromWishlist({ productId: item.productId, variantId: item.variantId }));
        const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
        localStorage.setItem(
          "wishlist",
          JSON.stringify(stored.filter((i) => !(i.productId === item.productId && i.variantId === item.variantId)))
        );
      }
    } else {
      toast("Already in cart");
    }
  };

  if (wishlist.length === 0) {
    return (
      <>
        <Navbar />
        <div className="wishlist-empty">
          <div className="wishlist-empty-icon">♡</div>
          <h2>Your wishlist is empty</h2>
          <p>Save frames you love to revisit later.</p>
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
        <Link to="/">Home</Link> / <span>Wishlist</span>
      </div>

      <div className="page-header">
        <div className="page-header-tag">Saved</div>
        <div className="page-header-title">Your Wishlist</div>
        <div className="page-header-sub">{wishlist.length} {wishlist.length === 1 ? "item" : "items"} saved</div>
      </div>

      <div className="section wishlist-section">
        <div className="wishlist-grid">
          {wishlist.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="wishlist-card">
              <Link to={`/products/${item.productId}`} className="wishlist-img-wrap">
                {item.image ? (
                  <img src={item.image} alt={item.name} />
                ) : (
                  <div className="wishlist-img-placeholder" />
                )}
                <button
                  className="wishlist-remove-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    handleRemove(item.productId, item.variantId);
                  }}
                  aria-label="Remove from wishlist"
                >
                  ×
                </button>
              </Link>
              <div className="wishlist-info">
                <Link to={`/products/${item.productId}`} className="wishlist-name">
                  {item.name}
                </Link>
                <div className="wishlist-meta">
                  {item.frameColor && <span>{item.frameColor}</span>}
                  {item.frameStyle && <span>{item.frameStyle}</span>}
                </div>
                <div className="wishlist-price">NPR {item.price?.toFixed(2)}</div>
                <button
                  className="btn-filled wishlist-cart-btn"
                  onClick={() => handleAddToCart(item)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <RelatedProducts
        title="Discover More"
        subtitle="More styles to explore"
        excludeIds={wishlist.map((i) => i.productId)}
      />

      <Footer />
    </>
  );
};

export default Wishlist;
