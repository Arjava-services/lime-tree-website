import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StorefrontLayout from '../components/StorefrontLayout';

const CARDS = [
  { id: 'cardRiyaaTrends', label: 'Slide 1 of 3: Riyaa Trends' },
  { id: 'cardGlowHome', label: 'Slide 2 of 3: Glow Home' },
  { id: 'cardEarkart', label: 'Slide 3 of 3: Earkart' },
];

export default function HomePage() {
  const gridRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const dragStateRef = useRef({ isDragging: false, startX: 0, startY: 0 });
  const scrollTickRef = useRef(false);

  useEffect(() => {
    try {
      sessionStorage.removeItem('limetree_brand_click');
    } catch {
      // ignore storage errors
    }

    const timer = window.setTimeout(() => {
      window.limetree3D?.reinit?.();
    }, 50);

    const handleResize = () => {
      if (window.innerWidth > 768 && gridRef.current) {
        gridRef.current.scrollLeft = 0;
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const isMobile = () => window.innerWidth <= 768;

  const scrollToCard = (idx) => {
    if (!isMobile() || !gridRef.current) return;
    let nextIdx = idx;
    if (nextIdx < 0) nextIdx = CARDS.length - 1;
    if (nextIdx >= CARDS.length) nextIdx = 0;
    setActiveSlide(nextIdx);

    const cardEls = gridRef.current.querySelectorAll('.nature-brand-card');
    const card = cardEls[nextIdx];
    if (card) {
      const targetScrollLeft = card.offsetLeft - (gridRef.current.clientWidth - card.clientWidth) / 2;
      try {
        gridRef.current.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
      } catch {
        gridRef.current.scrollLeft = targetScrollLeft;
      }
    }
  };

  const handleGridScroll = () => {
    if (!isMobile() || !gridRef.current || scrollTickRef.current) return;
    scrollTickRef.current = true;
    window.requestAnimationFrame(() => {
      const grid = gridRef.current;
      if (grid) {
        const cards = Array.from(grid.querySelectorAll('.nature-brand-card'));
        const gridCenter = grid.scrollLeft + grid.clientWidth / 2;
        let closestIdx = 0;
        let minDiff = Infinity;
        cards.forEach((card, idx) => {
          const cardCenter = card.offsetLeft + card.clientWidth / 2;
          const diff = Math.abs(cardCenter - gridCenter);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });
        setActiveSlide(closestIdx);
      }
      scrollTickRef.current = false;
    });
  };

  const handleTouchStart = (e) => {
    dragStateRef.current.isDragging = false;
    if (e.touches.length === 1) {
      dragStateRef.current.startX = e.touches[0].clientX;
      dragStateRef.current.startY = e.touches[0].clientY;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 1) {
      const dx = Math.abs(e.touches[0].clientX - dragStateRef.current.startX);
      const dy = Math.abs(e.touches[0].clientY - dragStateRef.current.startY);
      if (dx > 6 || dy > 6) {
        dragStateRef.current.isDragging = true;
      }
    }
  };

  const handleTouchCancel = () => {
    dragStateRef.current.isDragging = false;
  };

  const handleGridClickCapture = (e) => {
    if (dragStateRef.current.isDragging) {
      e.preventDefault();
      e.stopPropagation();
      dragStateRef.current.isDragging = false;
    }
  };

  const handleGridKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollToCard(activeSlide + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollToCard(activeSlide - 1);
    }
  };

  return (
    <StorefrontLayout
      bodyClass="home-page"
      title="LIMETREE — Luxury Multi-Business Lifestyle Collective | Fashion, Candles, Jewellery"
      description="Discover three curated artisan houses under one roof: Riyaa Trends apparel, Glow Home scented candles, and Earkart handcrafted jewellery."
      activeRoute="home"
      businessFilter={null}
      searchPlaceholder="Search clothes, candles, studs..."
      wishlistMessage="Select a brand below to explore products and saved wishlist items."
      footerMeta="GSTIN: 33AAAAA0000A1Z5 · HSN: 610910"
    >
      {/* NATURE HERO SECTION */}
      <main className="nature-hero-section" id="mainContent">
        <div className="nature-hero-container">
          {/* Prominently Featured LIMETREE Logo in Upper Centre */}
          <div className="nature-hero-header reveal-slide-up">
            <h1 className="sr-only">LIMETREE — Riyaa Trends, Glow Home, Earkart</h1>
            <Link to="/" className="nature-hero-logo-link" aria-label="LIMETREE Collective Home">
              <img
                src="/assets/homepage-limetree-logo-trans.png"
                alt="LIMETREE"
                className="nature-hero-logo-art"
                width="1390"
                height="355"
                data-parallax=""
                data-parallax-speed="-0.08"
              />
            </Link>
          </div>

          {/* SVG Definitions for Luxury Category Cutouts & Clips */}
          <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
            <defs>
              <clipPath id="clothingCurveClip" clipPathUnits="objectBoundingBox">
                <path d="M 0.34 0 C 0.52 0.12 0.52 0.36 0.30 0.65 C 0.18 0.80 0.20 0.92 0.24 1 L 1 1 L 1 0 Z" />
              </clipPath>
            </defs>
          </svg>

          {/* Three Brand Cards In One Row (Desktop Grid / Mobile Swipe Carousel) */}
          <div
            ref={gridRef}
            className="nature-brand-grid reveal-stagger"
            id="brandCardsCarousel"
            role="region"
            aria-roledescription="carousel"
            aria-label="LIMETREE Houses Carousel"
            tabIndex={0}
            onScroll={handleGridScroll}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchCancel={handleTouchCancel}
            onClickCapture={handleGridClickCapture}
            onKeyDown={handleGridKeyDown}
          >
            {/* 1. Clothing (Riyaa Trends) */}
            <Link
              to="/riyaa-trends"
              className={`nature-brand-card luxury-brand-card card-clothing${activeSlide === 0 ? ' active-slide' : ''}`}
              id="cardRiyaaTrends"
              role="group"
              aria-roledescription="slide"
              aria-label="1 of 3: Clothing by Riyaa Trends"
            >
              <div className="luxury-top-editorial">
                <div className="luxury-num-col">
                  <span className="luxury-num">01</span>
                  <span className="luxury-num-v-line"></span>
                </div>
                <h2 className="luxury-top-title">
                  <span className="sr-only">Riyaa Trends — </span>Clothing
                </h2>
                <p className="luxury-top-sub">Timeless styles for every you</p>
              </div>

              <div className="luxury-portal-frame portal-curved card-arch-portal">
                <img
                  src="/assets/luxury-category-clothing.jpg"
                  alt="Riyaa Trends Clothing"
                  className="card-arch-img luxury-card-img"
                  width="680"
                  height="850"
                  loading="eager"
                />
                <div className="luxury-gradient-overlay" aria-hidden="true"></div>
              </div>

              <div className="luxury-bottom-overlay-box">
                <span className="luxury-overlay-kicker">CLOTHING</span>
                <h3 className="luxury-overlay-brand">Riyaa Trends</h3>
                <p className="luxury-overlay-desc">Timeless styles for every you</p>
                <div className="luxury-overlay-action-row">
                  <span className="luxury-overlay-btn-pill">
                    Shop Now
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-btn-arrow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                  <span className="luxury-circle-arrow-btn" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-arrow-svg-dark"
                      fill="none"
                      stroke="#46591A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                </div>
              </div>
            </Link>

            {/* 2. Scented Candles (Glow Home) */}
            <Link
              to="/glow-home"
              className={`nature-brand-card luxury-brand-card card-candles${activeSlide === 1 ? ' active-slide' : ''}`}
              id="cardGlowHome"
              role="group"
              aria-roledescription="slide"
              aria-label="2 of 3: Scented Candles by Glow Home"
            >
              <div className="luxury-portal-frame full-bleed card-arch-portal">
                <img
                  src="/assets/luxury-category-candle.jpg"
                  alt="Glow Home Scented Candles"
                  className="card-arch-img luxury-card-img"
                  width="680"
                  height="850"
                  loading="eager"
                />
                <div className="luxury-gradient-overlay overlay-candles" aria-hidden="true"></div>
              </div>

              <div className="luxury-top-num-only" aria-hidden="true">
                <span className="luxury-num-light">02</span>
              </div>

              <div className="luxury-card-quote" aria-hidden="true">
                <span className="quote-text">
                  Calm
                  <br />
                  Scents
                  <br />
                  Better
                  <br />
                  Days
                </span>
                <span className="quote-line"></span>
              </div>

              <div className="luxury-bottom-overlay-box">
                <span className="luxury-overlay-kicker">HOME FRAGRANCE</span>
                <h2 className="luxury-overlay-brand">
                  <span className="sr-only">Scented Candles — </span>Glow Home
                </h2>
                <p className="luxury-overlay-desc">Calm and comfort</p>
                <div className="luxury-overlay-action-row">
                  <span className="luxury-overlay-btn-pill">
                    Shop Now
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-btn-arrow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                  <span className="luxury-circle-arrow-btn" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-arrow-svg-dark"
                      fill="none"
                      stroke="#46591A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                </div>
              </div>
            </Link>

            {/* 3. Jewellery (Earkart) */}
            <Link
              to="/earkart"
              className={`nature-brand-card luxury-brand-card card-jewellery${activeSlide === 2 ? ' active-slide' : ''}`}
              id="cardEarkart"
              role="group"
              aria-roledescription="slide"
              aria-label="3 of 3: Handcrafted Jewellery by Earkart"
            >
              <div className="luxury-top-editorial">
                <div className="luxury-num-col">
                  <span className="luxury-num">03</span>
                  <span className="luxury-num-v-line"></span>
                </div>
                <h2 className="luxury-top-title">
                  <span className="sr-only">Earkart — </span>Jewellery
                </h2>
                <p className="luxury-top-sub">Small details, big stories</p>
              </div>

              <div className="luxury-portal-frame portal-arch card-arch-portal">
                <img
                  src="/assets/luxury-category-jewellery.jpg"
                  alt="Earkart Handcrafted Jewellery"
                  className="card-arch-img luxury-card-img"
                  width="680"
                  height="850"
                  loading="eager"
                />
                <div className="luxury-gradient-overlay" aria-hidden="true"></div>
              </div>

              <div className="luxury-bottom-overlay-box">
                <span className="luxury-overlay-kicker">JEWELLERY</span>
                <h3 className="luxury-overlay-brand">Earkart</h3>
                <p className="luxury-overlay-desc">Elegant designs for you</p>
                <div className="luxury-overlay-action-row">
                  <span className="luxury-overlay-btn-pill">
                    Shop Now
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-btn-arrow"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                  <span className="luxury-circle-arrow-btn" aria-hidden="true">
                    <svg
                      viewBox="0 0 24 24"
                      className="luxury-arrow-svg-dark"
                      fill="none"
                      stroke="#46591A"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                      <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Mobile Swipe Pagination Dots */}
          <div className="brand-swipe-dots" id="brandSwipeDots" role="tablist" aria-label="Brand Carousel Pagination">
            {CARDS.map((card, i) => (
              <button
                key={card.id}
                className={`swipe-dot${activeSlide === i ? ' active' : ''}`}
                data-index={i}
                role="tab"
                aria-selected={activeSlide === i}
                aria-controls={card.id}
                aria-label={card.label}
                tabIndex={activeSlide === i ? 0 : -1}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToCard(i);
                }}
              ></button>
            ))}
          </div>
        </div>
      </main>
    </StorefrontLayout>
  );
}
