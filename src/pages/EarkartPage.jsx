import React from 'react';
import StorefrontLayout from '../components/StorefrontLayout';

export default function EarkartPage() {
  const handleFilter = (category, e) => {
    window.limetreeStore?.filterByCategory(category, e.currentTarget);
  };

  return (
    <StorefrontLayout
      bodyClass="brand-page-earkart"
      title="Earkart — Handcrafted Minimalist Ear Studs & Fine Accents | LIMETREE"
      description="Discover Earkart at LIMETREE. Handcrafted ear studs, huggie hoops, and freshwater pearl drops made from 18K gold vermeil and recycled 925 sterling silver. 100% hypoallergenic for sensitive ears."
      activeRoute="earkart"
      businessFilter="earkart"
      searchPlaceholder="Search Earkart studs & hoops..."
      wishlistMessage="Your saved wishlist items are highlighted in the jewellery catalog below."
      footerMeta="GSTIN: 33AAAAA0000A1Z5 · HSN: 711790"
    >
      <section className="section-padding" id="boutiqueCatalog">
        <div className="container">
          <div className="section-header text-center reveal-slide-up">
            <div className="section-subtitle">Earkart Precious Accents</div>
            <h2 className="section-title">The Complete Ear Studs &amp; Hoops Collection</h2>
            <p className="section-desc">
              From sparkling solitaire cz studs to architectural twisted huggies and organic baroque freshwater pearls,
              curate your everyday ear stack.
            </p>
          </div>

          <div className="catalog-controls reveal-slide-up" style={{ marginBottom: '2rem' }}>
            <div className="filter-tabs">
              <button className="filter-tab active" onClick={(e) => handleFilter(null, e)}>
                All Jewellery
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('ear-studs', e)}>
                Ear Studs
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('huggie-hoops', e)}>
                Huggie Hoops
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('pearl-drops', e)}>
                Pearl Drops
              </button>
            </div>

            <div className="filter-actions">
              <label className="stock-filter-toggle">
                <input type="checkbox" id="inStockToggle" />
                <span>In Stock Only</span>
              </label>

              <select className="sort-select" id="catalogSortSelect" aria-label="Sort Jewellery">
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
            Earkart Atelier Insiders
          </div>
          <h2
            style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '2.2rem',
              marginBottom: '1rem',
              color: 'var(--color-primary)',
            }}
          >
            First Glimpse of Limited Edition Studs
          </h2>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            Subscribers enjoy priority access to small-batch 18K vermeil ear drops and seasonal jewellery curation
            notes.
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
              Join
            </button>
          </form>
        </div>
      </section>
    </StorefrontLayout>
  );
}
