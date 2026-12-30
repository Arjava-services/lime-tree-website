import React, { useRef, useState } from 'react';
import StorefrontLayout from '../components/StorefrontLayout';

const WORKSHOP_VIDEOS = [
  {
    src: '/assets/videos/video_20260927_183214.mp4',
    poster: '/assets/glow-home/IMG_20260816_171236.jpg',
    label: '▶ Play: Hand-Pouring Batch I',
  },
  {
    src: '/assets/videos/video_20260927_123941.mp4',
    poster: '/assets/glow-home/IMG_20260927_124013.jpg',
    label: '▶ Play: Pastel Votives Casting',
  },
  {
    src: '/assets/videos/video_20260927_183225.mp4',
    poster: '/assets/glow-home/IMG_20260906_112045.jpg',
    label: '▶ Play: Amber Tin Studio',
  },
];

export default function GlowHomePage() {
  const videoRef = useRef(null);
  const [activeVideo, setActiveVideo] = useState(WORKSHOP_VIDEOS[0]);

  const handleFilter = (category, e) => {
    window.limetreeStore?.filterByCategory(category, e.currentTarget);
  };

  const handleSelectVideo = (video) => {
    setActiveVideo(video);
    if (videoRef.current) {
      videoRef.current.src = video.src;
      videoRef.current.poster = video.poster;
      videoRef.current.play().catch(() => {});
    }
  };

  return (
    <StorefrontLayout
      bodyClass="brand-page-glow"
      title="Glow Home — Hand-Poured Scented Botanical Candles & Aromas | LIMETREE"
      description="Discover Glow Home at LIMETREE. Hand-poured organic soy wax candles, lead-free cotton wicks, therapeutic essential oil fragrances, and luxury amber keepsake jars with 45+ hour burn times."
      activeRoute="glow"
      businessFilter="glow-home"
      searchPlaceholder="Search Glow Home candles & aromas..."
      wishlistMessage="Your saved wishlist items are highlighted in the candle catalog below."
      footerMeta="GSTIN: 33AAAAA0000A1Z5 · HSN: 340600"
    >
      <section className="section-padding" id="boutiqueCatalog">
        <div className="container">
          <div className="section-header text-center reveal-slide-up">
            <div className="section-subtitle">Glow Home Olfactory Collection</div>
            <h2 className="section-title">Hand-Poured Scented Candles</h2>
            <p className="section-desc">
              Choose from French lavender, wild bergamot, ceremonial sandalwood, and sweet bourbon vanilla formulated
              for living rooms, study tables, and meditative baths.
            </p>
          </div>

          <div className="catalog-controls reveal-slide-up" style={{ marginBottom: '2rem' }}>
            <div className="filter-tabs">
              <button className="filter-tab active" onClick={(e) => handleFilter(null, e)}>
                All Candles
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('scented-candles', e)}>
                Scented Candles
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('aromatherapy', e)}>
                Aromatherapy
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('jar-candles', e)}>
                Jar Candles
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('gift-sets', e)}>
                Gift Boxes
              </button>
            </div>

            <div className="filter-actions">
              <label className="stock-filter-toggle">
                <input type="checkbox" id="inStockToggle" />
                <span>In Stock Only</span>
              </label>

              <select className="sort-select" id="catalogSortSelect" aria-label="Sort Candles">
                <option value="newest">Featured Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          <div className="product-grid" id="productCatalogGrid"></div>
        </div>
      </section>

      {/* GLOW HOME ARTISAN WORKSHOP VIDEO SECTION */}
      <section
        className="section-padding reveal-slide-up"
        style={{
          background: 'var(--color-bg-base)',
          borderTop: '1px solid var(--color-border)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="container" style={{ maxWidth: '960px' }}>
          <div className="section-header text-center">
            <div className="section-subtitle">Behind The Craft</div>
            <h2 className="section-title">Artisan Hand-Pouring in Motion</h2>
            <p className="section-desc">
              Watch our candle makers carefully prepare natural wax, center the cotton wicks, and hand-pour in micro
              batches.
            </p>
          </div>

          <div
            style={{
              position: 'relative',
              borderRadius: 'var(--radius-md)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              background: '#000000',
              marginBottom: '1.5rem',
            }}
            data-parallax=""
            data-parallax-speed="-0.08"
          >
            <video
              ref={videoRef}
              id="glowWorkshopVideo"
              controls
              playsInline
              preload="metadata"
              poster={activeVideo.poster}
              style={{
                width: '100%',
                display: 'block',
                maxHeight: '520px',
                objectFit: 'cover',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <source src={activeVideo.src} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {WORKSHOP_VIDEOS.map((video) => (
              <button
                key={video.src}
                type="button"
                className="btn btn-outline-light btn-sm"
                onClick={() => handleSelectVideo(video)}
                style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
              >
                {video.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER SIGNUP */}
      <section
        className="section-padding"
        style={{
          background: 'var(--color-bg-surface)',
          borderTop: '1px solid var(--color-border)',
          textAlign: 'center',
        }}
      >
        <div className="container reveal-slide-up" style={{ maxWidth: '680px' }}>
          <div
            style={{
              fontSize: '0.85rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              color: 'var(--color-leaf-green)',
              marginBottom: '0.5rem',
            }}
          >
            Glow Home Fragrance Society
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2.2rem',
              marginBottom: '1rem',
              color: 'var(--color-primary)',
            }}
          >
            Receive Quarterly Aroma Discoveries
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Subscribe to receive early invitations to limited holiday batch pourings and botanical room diffuser
            launches.
          </p>
          <form
            id="newsletterForm"
            style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', maxWidth: '480px', margin: '0 auto' }}
          >
            <input
              type="email"
              id="newsletterEmail"
              placeholder="Enter your email address..."
              required
              style={{
                flex: 1,
                padding: '0.85rem 1.2rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg-input)',
                color: 'var(--color-text-main)',
                outline: 'none',
              }}
            />
            <button type="submit" className="btn btn-primary" style={{ fontWeight: 700 }}>
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </StorefrontLayout>
  );
}
