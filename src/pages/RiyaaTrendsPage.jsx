import React from 'react';
import StorefrontLayout from '../components/StorefrontLayout';

export default function RiyaaTrendsPage() {
  const handleFilter = (category, e) => {
    window.limetreeStore?.filterByCategory(category, e.currentTarget);
  };

  return (
    <StorefrontLayout
      bodyClass="brand-page-riyaa"
      title="Riyaa Trends — Elevated Everyday Apparel & Organic Streetwear | LIMETREE"
      description="Explore Riyaa Trends apparel at LIMETREE. Premium 240+ GSM combed organic cotton t-shirts, oversized tees, tailored French terry trackpants, and utility shorts in sizes XS to XXL."
      activeRoute="riyaa"
      businessFilter="riyaa-trends"
      searchPlaceholder="Search Riyaa Trends apparel..."
      wishlistMessage="Your saved wishlist items are highlighted in the boutique catalog below."
      footerMeta="GSTIN: 33AAAAA0000A1Z5 · HSN: 610910"
      showSizeChartLink={true}
    >
      <section className="section-padding" id="boutiqueCatalog">
        <div className="container">
          <div className="section-header text-center reveal-slide-up">
            <div className="section-subtitle">Riyaa Trends Curated Wardrobe</div>
            <h2 className="section-title">The Complete Apparel Collection</h2>
            <p className="section-desc">
              Select from classic relaxed tees, drop-shoulder streetwear cuts, brushed French terry trackpants, and
              utility cargo shorts.
            </p>
          </div>

          <div className="catalog-controls reveal-slide-up" style={{ marginBottom: '2rem' }}>
            <div className="filter-tabs">
              <button className="filter-tab active" onClick={(e) => handleFilter(null, e)}>
                All Apparel
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('t-shirts', e)}>
                T-Shirts
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('oversized-tees', e)}>
                Oversized Tees
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('trackpants', e)}>
                Trackpants
              </button>
              <button className="filter-tab" onClick={(e) => handleFilter('shorts', e)}>
                Shorts
              </button>
            </div>

            <div className="filter-actions">
              <label className="stock-filter-toggle">
                <input type="checkbox" id="inStockToggle" />
                <span>In Stock Only</span>
              </label>

              <select className="sort-select" id="catalogSortSelect" aria-label="Sort Apparel">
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
    </StorefrontLayout>
  );
}
