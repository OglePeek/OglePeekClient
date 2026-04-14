import React, { useEffect, useState, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addToWishlist } from "../redux/wishlist/wishlist.actions";
import { addToCart } from "../redux/CartPage/action";
import toast from "react-hot-toast";
import "./RelatedProducts.css";

const RelatedProducts = ({
  title = "You May Also Like",
  subtitle = "Curated for you",
  excludeIds = [],
  filterBy = {},
}) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const scrollRef = useRef(null);
  const dispatch  = useDispatch();
  const { wishlist } = useSelector((s) => s.wishlistReducer);
  const { cart }     = useSelector((s) => s.CartReducer);

  const HOST = process.env.REACT_APP_HOST || "http://localhost:8000";

  useEffect(() => {
    const fetchRelated = async () => {
      setLoading(true);
      try {
        const excludeSet = new Set(excludeIds);
        let results = [];

        if (filterBy.frameStyle || filterBy.productType) {
          const qs = new URLSearchParams({
            frameStyle:  filterBy.frameStyle  || "",
            productType: filterBy.productType || "",
            gender:      filterBy.gender      || "",
            page: 0,
          }).toString();
          const res  = await fetch(`${HOST}/api/product?${qs}`);
          const data = await res.json();
          results = data.filter((p) => !excludeSet.has(p._id));
        }

        if (results.length < 4) {
          const res  = await fetch(`${HOST}/api/product?page=0`);
          const data = await res.json();
          const general = data.filter(
            (p) => !excludeSet.has(p._id) && !results.find((r) => r._id === p._id)
          );
          results = [...results, ...general];
        }

        const shuffled = results.sort(() => Math.random() - 0.5).slice(0, 10);
        setProducts(shuffled);
      } catch (err) {
        console.error("RelatedProducts fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRelated();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [excludeIds.join(","), filterBy.frameStyle, filterBy.productType]);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateScrollState();
    el.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [products, updateScrollState]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -440 : 440, behavior: "smooth" });
  };

  const handleWishlist = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const variant = product.variants?.[0];
    if (!variant) return;
    const already = wishlist.find(
      (i) => i.productId === product._id && i.variantId === variant._id
    );
    if (already) {
      toast("Already in wishlist");
      return;
    }
    const item = {
      productId: product._id, variantId: variant._id,
      image: variant.images?.[0], name: product.name, price: variant.price,
      frameStyle: product.frameStyle, frameColor: variant.frameColor,
      description: product.description, material: product.material,
      lens: product.lens, frameType: product.frameType,
    };
    dispatch(addToWishlist(item));
    const stored = JSON.parse(localStorage.getItem("wishlist")) || [];
    stored.push(item);
    localStorage.setItem("wishlist", JSON.stringify(stored));
    toast.success("Saved to wishlist");
  };

  const handleCart = (e, product) => {
    e.preventDefault();
    e.stopPropagation();
    const variant = product.variants?.[0];
    if (!variant) return;
    const already = cart.find(
      (i) => i.productId === product._id && i.variantId === variant._id
    );
    if (already) { toast("Already in bag"); return; }
    const item = {
      productId: product._id, variantId: variant._id, quantity: 1,
      name: product.name, price: variant.price, image: variant.images?.[0],
      frameColor: variant.frameColor, frameStyle: product.frameStyle,
      material: product.material, lens: product.lens,
      frameType: product.frameType, description: product.description,
    };
    dispatch(addToCart(item));
  };

  if (!loading && products.length === 0) return null;

  return (
    <section className="rp-section">
      <div className="rp-header">
        <div className="rp-header-left">
          <div className="rp-eyebrow">{subtitle}</div>
          <h2 className="rp-title">{title}</h2>
        </div>
        <div className="rp-header-right">
          <Link to="/products" className="rp-view-all">View all</Link>
          <div className="rp-arrows">
            <button
              className={`rp-arrow${canScrollLeft ? "" : " disabled"}`}
              onClick={() => scroll("left")}
              aria-label="Scroll left"
            >‹</button>
            <button
              className={`rp-arrow${canScrollRight ? "" : " disabled"}`}
              onClick={() => scroll("right")}
              aria-label="Scroll right"
            >›</button>
          </div>
        </div>
      </div>

      <div className="rp-track-wrap">
        {canScrollLeft  && <div className="rp-fade rp-fade--left"  />}
        {canScrollRight && <div className="rp-fade rp-fade--right" />}

        <div className="rp-track" ref={scrollRef}>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rp-card rp-card--skeleton">
                  <div className="rp-img-wrap rp-skeleton-img" />
                  <div className="rp-info">
                    <div className="rp-skeleton-line" style={{ width: "60%" }} />
                    <div className="rp-skeleton-line" style={{ width: "35%" }} />
                  </div>
                </div>
              ))
            : products.map((product) => {
                const variant = product.variants?.[0];
                const image   = variant?.images?.[0];
                const inWish  = wishlist.find((i) => i.productId === product._id);
                const inCart  = cart.find((i) => i.productId === product._id);

                return (
                  <Link
                    to={`/products/${product._id}`}
                    key={product._id}
                    className="rp-card"
                  >
                    <div className="rp-img-wrap">
                      {image
                        ? <img src={image} alt={product.name} loading="lazy" />
                        : <div className="rp-img-empty" />
                      }

                      {/* Wishlist heart — top right corner */}
                      <button
                        className={`rp-wish-btn${inWish ? " wished" : ""}`}
                        onClick={(e) => handleWishlist(e, product)}
                        aria-label="Save to wishlist"
                      >
                        {inWish ? "♥" : "♡"}
                      </button>

                      {/* Quick-add — bottom bar on hover */}
                      <div className="rp-quick-add">
                        <button
                          className="rp-quick-add-btn"
                          onClick={(e) => handleCart(e, product)}
                        >
                          {inCart ? "In Bag ✓" : "Quick Add"}
                        </button>
                      </div>
                    </div>

                    <div className="rp-info">
                      <div className="rp-name">{product.name}</div>
                      <div className="rp-price">NPR {variant?.price?.toLocaleString()}</div>
                    </div>
                  </Link>
                );
              })
          }
        </div>
      </div>
    </section>
  );
};

export default RelatedProducts;
