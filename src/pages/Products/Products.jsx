import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist } from "../../redux/wishlist/wishlist.actions";
import { addToCart } from "../../redux/CartPage/action";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import toast from "react-hot-toast";
import {
  Gender, ProductTypes, FrameColor, FrameType, FrameStyle, Material, Lens,
} from "./FilterDetails";
import "./Products.css";

const FilterGroup = ({ title, options, value, onChange }) => (
  <div className="filter-group">
    <h3>{title}</h3>
    {options.map((opt) => {
      const val = opt.title || opt;
      const isChecked = value === val;
      return (
        <div
          key={val}
          className="filter-option"
          onClick={() => onChange(isChecked ? "" : val)}
        >
          <div className={`filter-checkbox ${isChecked ? "checked" : ""}`} />
          <span>{opt.name || val}</span>
        </div>
      );
    })}
  </div>
);

const Products = () => {
  const location = useLocation();
  const dispatch = useDispatch();
  const { cart } = useSelector((s) => s.CartReducer);
  const { wishlist } = useSelector((s) => s.wishlistReducer);

  const params = new URLSearchParams(location.search);

  const [products, setProducts] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [productType, setProductType] = useState(params.get("productType") || "");
  const [frameType, setFrameType] = useState("");
  const [frameStyle, setFrameStyle] = useState("");
  const [page, setPage] = useState(0);
  const [sort, setSort] = useState("");
  const [gender, setGender] = useState("");
  const [frameColor, setFrameColor] = useState("");
  const [lens, setLens] = useState("");
  const [material, setMaterial] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoaded(true);
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await fetch(
          `${HOST}/api/product?sort=${sort}&frameStyle=${frameStyle}&productType=${productType}&frameType=${frameType}&frameColor=${frameColor}&gender=${gender}&page=${page}&material=${material}&lens=${lens}`
        );
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoaded(false);
      }
    };
    fetchProducts();
  }, [page, sort, gender, productType, frameColor, frameType, frameStyle, lens, material]);

  const handleAddToWishlist = (e, product) => {
    e.preventDefault();
    const variant = product.variants?.[0];
    if (!variant) return;
    const item = {
      productId: product._id, variantId: variant._id,
      image: variant.images?.[0], name: product.name, price: variant.price,
      frameStyle: product.frameStyle, frameColor: variant.frameColor,
      description: product.description, material: product.material,
      lens: product.lens, frameType: product.frameType,
    };
    const exists = wishlist.find((i) => i.productId === item.productId && i.variantId === item.variantId);
    if (!exists) {
      dispatch(addToWishlist(item));
      const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
      stored.push(item);
      localStorage.setItem("wishlist", JSON.stringify(stored));
      toast.success("Added to wishlist");
    } else {
      toast("Already in wishlist");
    }
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    const variant = product.variants?.[0];
    if (!variant) return;
    const item = {
      productId: product._id, variantId: variant._id, quantity: 1,
      name: product.name, price: variant.price, image: variant.images?.[0],
      frameColor: variant.frameColor, frameStyle: product.frameStyle,
      material: product.material, lens: product.lens,
      frameType: product.frameType, description: product.description,
    };
    const exists = cart.find((c) => c.productId === item.productId && c.variantId === item.variantId);
    if (!exists) {
      dispatch(addToCart(item));
      toast.success("Added to cart");
    } else {
      toast("Already in cart");
    }
  };

  const activeFilters = [
    productType && { label: productType, clear: () => setProductType("") },
    gender && { label: gender, clear: () => setGender("") },
    frameType && { label: frameType, clear: () => setFrameType("") },
    frameStyle && { label: frameStyle, clear: () => setFrameStyle("") },
    frameColor && { label: frameColor, clear: () => setFrameColor("") },
    lens && { label: lens, clear: () => setLens("") },
    material && { label: material, clear: () => setMaterial("") },
  ].filter(Boolean);

  const FilterSidebar = () => (
    <div className="sidebar">
      <FilterGroup title="Gender" options={Gender} value={gender} onChange={setGender} />
      <FilterGroup title="Product Type" options={ProductTypes} value={productType} onChange={setProductType} />
      <FilterGroup title="Frame Type" options={FrameType} value={frameType} onChange={setFrameType} />
      <FilterGroup title="Frame Style" options={FrameStyle} value={frameStyle} onChange={setFrameStyle} />
      <FilterGroup title="Frame Color" options={FrameColor} value={frameColor} onChange={setFrameColor} />
      <FilterGroup title="Lens" options={Lens} value={lens} onChange={setLens} />
      <FilterGroup title="Material" options={Material} value={material} onChange={setMaterial} />
    </div>
  );

  return (
    <>
      <Navbar />

      {/* BANNER */}
      <div className="listing-banner">
        <div className="listing-banner-overlay">
          <h1>The Collection</h1>
          <p>Handcrafted eyewear — SS 2026</p>
        </div>
      </div>

      <div className="breadcrumb">
        <Link to="/">Home</Link> / <span>Collection</span>
      </div>

      <div className="listing-layout">
        {/* SIDEBAR desktop */}
        <FilterSidebar />

        {/* MAIN */}
        <div className="listing-main">
          <div className="listing-toolbar">
            <span className="listing-count">
              {products.length} {products.length === 1 ? "frame" : "frames"} found
            </span>
            <div className="toolbar-right">
              <button className="filter-mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                ⊞ Filters
              </button>
              <select
                className="sort-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Sort by</option>
                <option value="lowtohigh">Price: Low to High</option>
                <option value="hightolow">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Mobile filter — bottom sheet with backdrop */}
          {sidebarOpen && (
            <>
              <div
                className="filter-backdrop"
                onClick={() => setSidebarOpen(false)}
              />
              <div className="filter-panel-mobile">
                <div className="filter-panel-header">
                  <span className="filter-panel-title">Filters</span>
                  <button
                    className="filter-panel-close"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close filters"
                  >
                    ×
                  </button>
                </div>
                <div className="filter-panel-body">
                  <FilterGroup title="Gender" options={Gender} value={gender} onChange={setGender} />
                  <FilterGroup title="Product Type" options={ProductTypes} value={productType} onChange={setProductType} />
                  <FilterGroup title="Frame Type" options={FrameType} value={frameType} onChange={setFrameType} />
                  <FilterGroup title="Frame Style" options={FrameStyle} value={frameStyle} onChange={setFrameStyle} />
                  <FilterGroup title="Frame Color" options={FrameColor} value={frameColor} onChange={setFrameColor} />
                  <FilterGroup title="Lens" options={Lens} value={lens} onChange={setLens} />
                  <FilterGroup title="Material" options={Material} value={material} onChange={setMaterial} />
                </div>
                <div className="filter-panel-footer">
                  <button
                    className="filter-panel-clear"
                    onClick={() => {
                      setProductType(""); setGender(""); setFrameType("");
                      setFrameStyle(""); setFrameColor(""); setLens(""); setMaterial("");
                    }}
                  >
                    Clear all
                  </button>
                  <button
                    className="filter-panel-apply btn-filled"
                    onClick={() => setSidebarOpen(false)}
                  >
                    View Results
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Active filters */}
          {activeFilters.length > 0 && (
            <div className="active-filters">
              {activeFilters.map((f) => (
                <div key={f.label} className="filter-pill">
                  {f.label} <span onClick={f.clear}>×</span>
                </div>
              ))}
              <div
                className="filter-pill filter-pill--clear"
                onClick={() => {
                  setProductType(""); setGender(""); setFrameType("");
                  setFrameStyle(""); setFrameColor(""); setLens(""); setMaterial("");
                }}
              >
                Clear all
              </div>
            </div>
          )}

          {isLoaded ? (
            <div className="product-grid">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="product-card product-card--skeleton">
                  <div className="product-img-wrap skeleton-img" />
                  <div className="product-info">
                    <div className="skeleton-line" style={{ width: "60%" }} />
                    <div className="skeleton-line" style={{ width: "40%" }} />
                    <div className="skeleton-line" style={{ width: "30%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="no-products">
              <p>No frames match your filters.</p>
              <button className="btn-outline" onClick={() => {
                setProductType(""); setGender(""); setFrameType("");
                setFrameStyle(""); setFrameColor(""); setLens(""); setMaterial("");
              }}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((product) => {
                const variant = product.variants?.[0];
                const image = variant?.images?.[0];
                const inWishlist = wishlist.find((i) => i.productId === product._id);
                return (
                  <Link to={`/products/${product._id}`} key={product._id} className="product-card">
                    <div className="product-img-wrap">
                      {image ? (
                        <img src={image} alt={product.name} />
                      ) : (
                        <div className="product-img-placeholder" />
                      )}
                      {product.variants?.length > 0 && (
                        <div className="product-badge">New</div>
                      )}
                      <button
                        className={`wishlist-btn ${inWishlist ? "wished" : ""}`}
                        onClick={(e) => handleAddToWishlist(e, product)}
                        aria-label="Add to wishlist"
                      >
                        {inWishlist ? "♥" : "♡"}
                      </button>
                      <div className="product-actions">
                        <span onClick={(e) => handleAddToCart(e, product)}>Add to cart</span>
                        <span>Quick view</span>
                      </div>
                    </div>
                    <div className="product-info">
                      <div className="product-name">{product.name}</div>
                      <div className="product-style">{product.frameStyle}</div>
                      <div className="product-price-row">
                        <div className="product-price">
                          NPR {variant?.price || "—"}
                        </div>
                      </div>
                      {product.variants?.length > 1 && (
                        <div className="color-dots">
                          {product.variants.slice(0, 4).map((v) => (
                            <div
                              key={v._id}
                              className="cdot"
                              style={{ background: v.frameColor?.toLowerCase() || "#ccc" }}
                              title={v.frameColor}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {/* PAGINATION */}
          <div className="pagination">
            {page > 0 && (
              <button className="ppage" onClick={() => setPage(page - 1)}>←</button>
            )}
            {[0, 1, 2, 3, 4].map((p) => (
              <button
                key={p}
                className={`ppage ${page === p ? "active" : ""}`}
                onClick={() => setPage(p)}
              >
                {p + 1}
              </button>
            ))}
            <button className="ppage" onClick={() => setPage(page + 1)}>→</button>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Products;
