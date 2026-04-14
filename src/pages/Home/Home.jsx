import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

// Hero carousel images
import heroImg1 from "../../assets/images/topCorouselImage1.jpeg";
import heroImg2 from "../../assets/images/topCorouselImage2.jpeg";
import heroImg3 from "../../assets/images/topCorouselImage3.jpeg";
import heroImg4 from "../../assets/images/topCorouselImage4.jpeg";

// Collection static images
import col6 from "../../assets/images/6.jpeg";
import col7 from "../../assets/images/7.jpeg";
import col8 from "../../assets/images/8.jpeg";

// Lookbook grid
import lookbigImg from "../../assets/images/oglepeekGirl.jpeg";
import lookMid from "../../assets/images/oglepeekMan.jpeg";
import lookSmall from "../../assets/images/topCorouselImage5.jpeg";

// Editorial
import editorialImg from "../../assets/images/topCorouselImage7.jpeg";

import "./Home.css";

// ── Defined outside component so they're stable references ──
const HERO_SLIDES = [
  {
    eyebrow: "SS 2026 Collection",
    h1: <>See the world<br />differently.</>,
    sub: "Handcrafted frames designed for those who notice the details. UV400 protection meets timeless, considered form.",
    overlayLabel: "Wearing",
    overlayName: "The SS 2026 Collection",
    img: heroImg1,
  },
  {
    eyebrow: "New Arrivals",
    h1: <>Frames that<br />tell a story.</>,
    sub: "From dawn to dusk, every frame is built for the moments that matter. Lightweight, durable, unmistakably Oglepeek.",
    overlayLabel: "Wearing",
    overlayName: "The Aviator Series",
    img: heroImg2,
  },
  {
    eyebrow: "The Essentials",
    h1: <>Crafted for<br />the bold.</>,
    sub: "Clean lines, premium acetate, UV400 lenses. Oglepeek's most iconic shapes, refined for 2026.",
    overlayLabel: "Wearing",
    overlayName: "The Essentials Edit",
    img: heroImg3,
  },
  {
    eyebrow: "Limited Edition",
    h1: <>Less is more,<br />always.</>,
    sub: "The season's most considered collection — minimal forms for maximum impact. UV400. Handcrafted. Yours.",
    overlayLabel: "Wearing",
    overlayName: "The Limited Series",
    img: heroImg4,
  },
];

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const prevSlide = useCallback(() => {
    setHeroSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const nextSlide = useCallback(() => {
    setHeroSlide((s) => (s + 1) % HERO_SLIDES.length);
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    if (heroPaused) return;
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [heroPaused, nextSlide]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const HOST = process.env.REACT_APP_HOST;
        const res = await fetch(`${HOST}/api/product?page=0`);
        const data = await res.json();
        setFeaturedProducts(data.slice(0, 3));
      } catch (err) {
        console.error("Failed to fetch featured products", err);
      }
    };
    fetchFeatured();
  }, []);

  const slide = HERO_SLIDES[heroSlide];

  return (
    <div className="home">
      <Navbar />

      {/* ─── HERO ─── */}
      <section className="hero">
        {/* Left text — key forces re-animation on slide change */}
        <div className="hero-left">
          <div className="hero-text-content" key={heroSlide}>
            <div className="hero-eyebrow">{slide.eyebrow}</div>
            <h1 className="hero-h1">{slide.h1}</h1>
            <p className="hero-sub">{slide.sub}</p>
            <div className="hero-cta-row">
              <Link to="/products" className="btn-primary">Shop the collection</Link>
              <Link to="/products?productType=sunglasses" className="hero-btn-secondary">
                View lookbook
              </Link>
            </div>
          </div>

          {/* Slide counter */}
          <div className="hero-counter">
            <span className="hero-counter-current">0{heroSlide + 1}</span>
            <span className="hero-counter-divider" />
            <span className="hero-counter-total">0{HERO_SLIDES.length}</span>
          </div>
        </div>

        {/* Right image with crossfade */}
        <div
          className="hero-right"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
        >
          {HERO_SLIDES.map((s, i) => (
            <img
              key={i}
              src={s.img}
              alt={s.overlayName}
              className={`hero-slide-img${i === heroSlide ? " active" : ""}`}
            />
          ))}

          {/* Overlay sticker */}
          <div className="hero-right-overlay">
            <div className="hero-overlay-label">{slide.overlayLabel}</div>
            <div className="hero-overlay-name">{slide.overlayName}</div>
          </div>

          {/* Arrows */}
          <button className="hero-arrow hero-arrow--prev" onClick={prevSlide} aria-label="Previous slide">
            ‹
          </button>
          <button className="hero-arrow hero-arrow--next" onClick={nextSlide} aria-label="Next slide">
            ›
          </button>

          {/* Dots */}
          <div className="hero-dots">
            {HERO_SLIDES.map((_, i) => (
              <button
                key={i}
                className={`hero-dot${i === heroSlide ? " active" : ""}`}
                onClick={() => setHeroSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Bottom gradient */}
          <div className="hero-right-fade" />
        </div>
      </section>

      {/* ─── MARQUEE ─── */}
      <div className="marquee-bar">
        <div className="marquee-inner">
          &nbsp;&nbsp;&nbsp;&nbsp;FREE SHIPPING ON ALL ORDERS &nbsp;·&nbsp; UV400 PROTECTION &nbsp;·&nbsp; HANDCRAFTED FRAMES &nbsp;·&nbsp; 30-DAY RETURNS &nbsp;·&nbsp; NEW SS 2026 COLLECTION &nbsp;·&nbsp;
          FREE SHIPPING ON ALL ORDERS &nbsp;·&nbsp; UV400 PROTECTION &nbsp;·&nbsp; HANDCRAFTED FRAMES &nbsp;·&nbsp; 30-DAY RETURNS &nbsp;·&nbsp; NEW SS 2026 COLLECTION &nbsp;·&nbsp;
        </div>
      </div>

      {/* ─── FEATURED PRODUCTS ─── */}
      <section className="section">
        <div className="home-section-header">
          <div>
            <div className="section-tag">Featured</div>
            <div className="section-title">The Collection</div>
          </div>
          <Link to="/products" className="home-section-link">View all</Link>
        </div>

        <div className="products-grid">
          {featuredProducts.length > 0 ? (
            featuredProducts.map((product, i) => {
              const variant = product.variants?.[0];
              const staticImages = [col6, col7, col8];
              return (
                <Link to={`/products/${product._id}`} key={product._id} className="product-card">
                  <div className="product-img-wrap">
                    <img src={staticImages[i]} alt={product.name} />
                    <div className="product-badge">{i === 0 ? "New" : i === 2 ? "Best seller" : ""}</div>
                    <div className="product-img-overlay">
                      <span className="product-img-overlay-text">View Product →</span>
                    </div>
                  </div>
                  <div className="product-info">
                    <div className="product-name">{product.name}</div>
                    <div className="product-desc">{product.description}</div>
                    <div className="product-price-row">
                      <span className="product-price">NPR {variant?.price}</span>
                    </div>
                  </div>
                </Link>
              );
            })
          ) : (
            [0, 1, 2].map((i) => (
              <div key={i} className="product-card product-card--skeleton">
                <div className="product-img-wrap">
                  <div className="product-skeleton-img" />
                </div>
                <div className="product-info">
                  <div className="product-skeleton-line" style={{ width: "55%" }} />
                  <div className="product-skeleton-line" style={{ width: "75%" }} />
                  <div className="product-skeleton-line" style={{ width: "35%" }} />
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ─── LOOKBOOK ─── */}
      <div className="lookbook">
        <div className="home-section-header">
          <div>
            <div className="section-tag">Lookbook</div>
            <div className="section-title">Wear it your way</div>
          </div>
          <Link to="/products" className="home-section-link">Full lookbook</Link>
        </div>

        <div className="lookbook-grid">
          <div className="look-item look-item--big">
            <img src={lookbigImg} alt="Lookbook — woman wearing Oglepeek frames" />
            <div className="look-caption">
              <span>SS 2026</span>
              <span className="look-caption-name">The Femme Edit</span>
            </div>
          </div>
          <div className="look-item">
            <img src={lookMid} alt="Lookbook — man wearing Oglepeek frames" />
            <div className="look-caption">
              <span>SS 2026</span>
              <span className="look-caption-name">The Men's Edit</span>
            </div>
          </div>
          <div className="look-item">
            <img src={lookSmall} alt="Lookbook — frame detail" />
            <div className="look-caption">
              <span>SS 2026</span>
              <span className="look-caption-name">The Detail</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── EDITORIAL STRIP ─── */}
      <section className="editorial" id="about">
        <div className="editorial-img">
          <img src={editorialImg} alt="Editorial — Oglepeek style" />
        </div>
        <div className="editorial-text">
          <div className="editorial-eyebrow">The story</div>
          <h2 className="editorial-title">Style made<br />for the street.</h2>
          <p className="editorial-body">
            Oglepeek was born from a simple idea — that great eyewear shouldn't cost a fortune.
            Every frame is designed for real life, from morning coffee to golden hour.
          </p>
          <Link to="/products" className="editorial-btn">Our story</Link>
        </div>
      </section>

      {/* ─── FEATURES STRIP ─── */}
      <div className="features-strip" id="stores">
        <div className="feature-item">
          <div className="feature-icon">✦</div>
          <div className="feature-label">Free Shipping</div>
          <div className="feature-sub">On all orders</div>
        </div>
        <div className="feature-item">
          <div className="feature-icon">◎</div>
          <div className="feature-label">UV400 Protection</div>
          <div className="feature-sub">Every single frame</div>
        </div>
        <div className="feature-item">
          <div className="feature-icon">◇</div>
          <div className="feature-label">Handcrafted</div>
          <div className="feature-sub">Made with care</div>
        </div>
        <div className="feature-item">
          <div className="feature-icon">↩</div>
          <div className="feature-label">30-Day Returns</div>
          <div className="feature-sub">No questions asked</div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Home;
