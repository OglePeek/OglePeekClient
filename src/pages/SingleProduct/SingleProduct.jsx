import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { addToCart } from "../../redux/CartPage/action";
import { addToWishlist } from "../../redux/wishlist/wishlist.actions";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import RelatedProducts from "../../components/RelatedProducts";
import toast from "react-hot-toast";
import "./SingleProduct.css";

/* ── CSS-safe colour map for swatches ── */
const COLOR_MAP = {
  black:       "#1a1917",
  gold:        "#c8a96e",
  silver:      "#a8a8a8",
  gunmetal:    "#434343",
  brown:       "#7c5c3e",
  tortoise:    "#7b4a1e",
  "tortoise shell": "#7b4a1e",
  crystal:     "#d8d8cc",
  clear:       "#e8e5df",
  rose:        "#c47e7e",
  "rose gold": "#c9897b",
  navy:        "#1e2d5a",
  green:       "#3a5a3e",
  burgundy:    "#6e2230",
  red:         "#9e2a2a",
  white:       "#f0ede8",
  nude:        "#d4b89a",
  havana:      "#5c3317",
};

const resolveSwatchColor = (frameColor) => {
  if (!frameColor) return "#ccc";
  const key = frameColor.toLowerCase().trim();
  return COLOR_MAP[key] || frameColor;
};

const SPEC_ICONS = {
  lens:      "◎",
  material:  "◇",
  frameType: "▭",
  gender:    "✦",
};

const SingleProduct = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { cart } = useSelector((s) => s.CartReducer);
  const { wishlist } = useSelector((s) => s.wishlistReducer);

  const [product, setProduct] = useState(null);
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("story");
  const [imgZoomed, setImgZoomed] = useState(false);
  const [stickyVisible, setStickyVisible] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await axios.get(`${HOST}/api/product/${id}`);
        setProduct(res.data);
      } catch (err) {
        console.error("Failed to load product", err);
      }
    };
    fetchProduct();
  }, [id]);

  /* Show sticky bar after scrolling past the main CTA */
  useEffect(() => {
    const onScroll = () => setStickyVisible(window.scrollY > 480);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!product) {
    return (
      <>
        <Navbar />
        <div className="sp-loading">
          <div className="sp-skeleton-page">
            <div className="sp-skeleton-img-block" />
            <div className="sp-skeleton-info">
              <div className="sp-sk-line" style={{ width: "40%", height: 10 }} />
              <div className="sp-sk-line" style={{ width: "70%", height: 28 }} />
              <div className="sp-sk-line" style={{ width: "25%", height: 20 }} />
              <div className="sp-sk-line" style={{ width: "55%", height: 10 }} />
              <div className="sp-sk-line" style={{ width: "100%", height: 52 }} />
            </div>
          </div>
        </div>
      </>
    );
  }

  const variant = product.variants[selectedVariantIndex];

  const handleVariantSelect = (idx) => {
    setSelectedVariantIndex(idx);
    setCurrentImageIndex(0);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    const item = {
      productId: product._id, variantId: variant._id, quantity,
      name: product.name, price: variant.price, image: variant.images?.[0],
      frameColor: variant.frameColor, frameStyle: product.frameStyle,
      material: product.material, lens: product.lens,
      frameType: product.frameType, description: product.description,
    };
    const exists = cart.find((c) => c.productId === item.productId && c.variantId === item.variantId);
    if (!exists) {
      dispatch(addToCart(item));
    } else {
      toast("Already in your bag");
    }
  };

  const handleAddToWishlist = () => {
    if (inWishlist) return;
    const item = {
      productId: product._id, variantId: variant._id, image: variant.images?.[0],
      name: product.name, price: variant.price, frameStyle: product.frameStyle,
      frameColor: variant.frameColor, description: product.description,
      material: product.material, lens: product.lens, frameType: product.frameType,
    };
    dispatch(addToWishlist(item));
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    stored.push(item);
    localStorage.setItem("wishlist", JSON.stringify(stored));
    toast.success("Saved to wishlist");
  };

  const inWishlist = wishlist.find((i) => i.productId === product._id && i.variantId === variant._id);
  const inCart     = cart.find((c) => c.productId === product._id && c.variantId === variant._id);

  const specChips = [
    product.lens      && { icon: SPEC_ICONS.lens,      label: product.lens },
    product.material  && { icon: SPEC_ICONS.material,  label: product.material },
    product.frameType && { icon: SPEC_ICONS.frameType, label: product.frameType },
    product.gender    && { icon: SPEC_ICONS.gender,    label: product.gender },
  ].filter(Boolean);

  return (
    <>
      <Navbar />

      {/* BREADCRUMB */}
      <div className="breadcrumb">
        <Link to="/">Home</Link>
        <span className="bc-sep">/</span>
        <Link to="/products">Collection</Link>
        <span className="bc-sep">/</span>
        <span>{product.name}</span>
      </div>

      <div className="sp-container">

        {/* ── IMAGE PANEL ── */}
        <div className="sp-images">
          {variant.images?.length > 1 && (
            <div className="sp-thumbnails">
              {variant.images.map((img, idx) => (
                <div
                  key={idx}
                  className={`sp-thumb ${currentImageIndex === idx ? "active" : ""}`}
                  onClick={() => setCurrentImageIndex(idx)}
                >
                  <img src={img} alt={`View ${idx + 1}`} />
                </div>
              ))}
            </div>
          )}

          <div
            className={`sp-main-img ${imgZoomed ? "zoomed" : ""}`}
            onMouseEnter={() => setImgZoomed(true)}
            onMouseLeave={() => setImgZoomed(false)}
          >
            {variant.images?.length > 0 ? (
              <img src={variant.images[currentImageIndex]} alt={product.name} />
            ) : (
              <div className="sp-img-placeholder" />
            )}

            {variant.images?.length > 1 && (
              <div className="sp-img-counter">
                {currentImageIndex + 1} / {variant.images.length}
              </div>
            )}

            {variant.images?.length > 1 && (
              <>
                <button
                  className="sp-img-nav sp-img-nav--prev"
                  onClick={() => setCurrentImageIndex(Math.max(0, currentImageIndex - 1))}
                >‹</button>
                <button
                  className="sp-img-nav sp-img-nav--next"
                  onClick={() => setCurrentImageIndex(Math.min(variant.images.length - 1, currentImageIndex + 1))}
                >›</button>
              </>
            )}
          </div>
        </div>

        {/* ── INFO PANEL ── */}
        <div className="sp-info">

          {/* Category eyebrow */}
          <div className="sp-eyebrow">{product.frameStyle}</div>
          <h1 className="sp-name">{product.name}</h1>
          <div className="sp-price">NPR {variant.price?.toLocaleString()}</div>

          {/* Stock status */}
          <div className={`sp-stock ${variant.inStock < 5 ? "low" : ""}`}>
            {variant.inStock < 5
              ? `⚠ Only ${variant.inStock} left`
              : "✓ In stock — ready to ship"}
          </div>

          {/* ── COLOUR SWATCHES ── */}
          {product.variants?.length > 1 && (
            <div className="sp-section">
              <div className="sp-section-label">
                Colour — <span>{variant.frameColor}</span>
              </div>
              <div className="sp-swatches">
                {product.variants.map((v, idx) => {
                  const hasImage = Boolean(v.images?.[0]);
                  return (
                    <button
                      key={v._id}
                      className={`sp-swatch ${selectedVariantIndex === idx ? "active" : ""}`}
                      onClick={() => handleVariantSelect(idx)}
                      title={v.frameColor}
                      aria-label={v.frameColor}
                    >
                      {hasImage ? (
                        <img src={v.images[0]} alt={v.frameColor} />
                      ) : (
                        <span
                          className="sp-swatch-dot"
                          style={{ background: resolveSwatchColor(v.frameColor) }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── QUANTITY ── */}
          <div className="sp-section">
            <div className="sp-section-label">Quantity</div>
            <div className="sp-qty">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="sp-qty-btn">−</button>
              <span className="sp-qty-val">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(variant.inStock, quantity + 1))} className="sp-qty-btn">+</button>
            </div>
          </div>

          {/* ── CTA BUTTONS ── */}
          <div className="sp-actions">
            <button className="sp-add-cart" onClick={handleAddToCart}>
              {inCart ? "✓ In Your Bag" : "Add to Bag"}
            </button>
            <button
              className={`sp-wishlist-link ${inWishlist ? "wished" : ""}`}
              onClick={handleAddToWishlist}
            >
              {inWishlist ? "♥ Saved to Wishlist" : "♡ Save to Wishlist"}
            </button>
          </div>

          {/* ── TRUST SIGNALS ── */}
          <div className="sp-trust">
            <span>✦ Free shipping</span>
            <span>↩ 30-day returns</span>
            <span>◎ Authentic product</span>
          </div>

          {/* ── SPEC STRIP ── */}
          {specChips.length > 0 && (
            <div className="sp-spec-strip">
              {specChips.map((chip, i) => (
                <div key={i} className="sp-spec-chip">
                  <span className="sp-spec-icon">{chip.icon}</span>
                  <span className="sp-spec-label">{chip.label}</span>
                </div>
              ))}
            </div>
          )}

          {/* ── TABS ── */}
          <div className="sp-tabs">
            {[
              { key: "story",    label: "Story"   },
              { key: "details",  label: "Details" },
              { key: "shipping", label: "Care & Delivery" },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`sp-tab ${activeTab === key ? "active" : ""}`}
                onClick={() => setActiveTab(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="sp-tab-content">
            {activeTab === "story" && (
              <p className="sp-desc">{product.description}</p>
            )}
            {activeTab === "details" && (
              <ul className="sp-specs">
                <li><strong>Frame Style</strong>  <span>{product.frameStyle}</span></li>
                <li><strong>Frame Type</strong>   <span>{product.frameType}</span></li>
                <li><strong>Lens</strong>          <span>{product.lens}</span></li>
                <li><strong>Material</strong>      <span>{product.material}</span></li>
                <li><strong>Gender</strong>        <span>{product.gender}</span></li>
                <li><strong>Product Type</strong>  <span>{product.productType}</span></li>
                <li><strong>Frame Colour</strong>  <span>{variant.frameColor}</span></li>
                <li><strong>Size</strong>          <span>{variant.size || "Standard"}</span></li>
              </ul>
            )}
            {activeTab === "shipping" && (
              <div className="sp-shipping">
                <p>Free shipping on all orders. Delivered within 5–7 business days.</p>
                <p>30-day hassle-free returns for all non-sale items.</p>
                <p>Express delivery available at checkout.</p>
              </div>
            )}
          </div>

        </div>
      </div>

      <RelatedProducts
        title="You May Also Like"
        subtitle="Similar styles"
        excludeIds={[product._id]}
        filterBy={{
          frameStyle:  product.frameStyle,
          productType: product.productType,
          gender:      product.gender,
        }}
      />

      <Footer />

      {/* ── STICKY MOBILE CTA BAR ── */}
      <div className={`sp-sticky-bar ${stickyVisible ? "visible" : ""}`}>
        <div className="sp-sticky-info">
          <div className="sp-sticky-name">{product.name}</div>
          <div className="sp-sticky-price">NPR {variant.price?.toLocaleString()}</div>
        </div>
        <button className="sp-sticky-btn" onClick={handleAddToCart}>
          {inCart ? "In Bag ✓" : "Add to Bag"}
        </button>
      </div>
    </>
  );
};

export default SingleProduct;
