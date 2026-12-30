import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function AdminPage() {
  useEffect(() => {
    document.body.className = '';
    document.title = 'LIMETREE — Executive Store Management & Analytics Portal';

    // Load admin.css only while on /admin so it never bleeds into storefront pages
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/admin.css';
    link.dataset.ltAdminCss = '1';
    document.head.appendChild(link);

    const timer = window.setTimeout(() => {
      window.limetreeAdmin?.mount?.();
      window.limetreeAnimations?.refresh?.();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      link.remove();
    };
  }, []);

  const closeInvoiceModal = () => {
    if (window.limetreeStore?.closeModal) {
      window.limetreeStore.closeModal();
    } else {
      document.getElementById('invoiceModal')?.classList.remove('active');
    }
  };

  return (
    <>
      <div className="admin-layout">
        {/* ADMIN SIDEBAR */}
        <aside className="admin-sidebar" aria-label="Admin Navigation">
          <div className="admin-sidebar-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link to="/" title="Return to Storefront" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <img src="/assets/logo-white.png" alt="LIMETREE" style={{ height: '42px', width: 'auto', objectFit: 'contain' }} />
            </Link>
            <span className="admin-brand-badge">ADMIN</span>
          </div>

          <ul className="admin-nav-list">
            <li className="admin-nav-item active" data-tab="overview">
              <span className="admin-nav-icon">📊</span>
              <span>Overview</span>
            </li>
            <li className="admin-nav-item" data-tab="products">
              <span className="admin-nav-icon">👗</span>
              <span>Product Catalog</span>
            </li>
            <li className="admin-nav-item" data-tab="bulk-upload">
              <span className="admin-nav-icon">📥</span>
              <span>Bulk CSV Upload</span>
            </li>
            <li className="admin-nav-item" data-tab="inventory">
              <span className="admin-nav-icon">📦</span>
              <span>Inventory &amp; LIFO</span>
            </li>
            <li className="admin-nav-item" data-tab="orders">
              <span className="admin-nav-icon">🛍️</span>
              <span>Orders &amp; Tracking</span>
            </li>
            <li className="admin-nav-item" data-tab="returns">
              <span className="admin-nav-icon">🔄</span>
              <span>7-Day Returns</span>
            </li>
            <li className="admin-nav-item" data-tab="reports">
              <span className="admin-nav-icon">📈</span>
              <span>Financial Reports</span>
            </li>
            <li className="admin-nav-item" data-tab="settings">
              <span className="admin-nav-icon">⚙️</span>
              <span>Store Settings</span>
            </li>
          </ul>

          <div className="admin-sidebar-footer">
            <Link to="/" className="store-link-btn" target="_blank" rel="noopener noreferrer">
              <span>🏪</span>
              <span>View Live Storefront &rarr;</span>
            </Link>
          </div>
        </aside>

        {/* MAIN ADMIN WORKSPACE */}
        <main className="admin-main">
          <header className="admin-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <button
                id="adminSidebarToggle"
                className="btn btn-secondary btn-sm"
                style={{ display: 'none', padding: '0.4rem 0.6rem' }}
                aria-label="Toggle Sidebar"
              >
                ☰
              </button>
              <h1 className="admin-topbar-title" id="adminCurrentTabTitle">
                Executive Overview
              </h1>
            </div>

            <div className="admin-topbar-actions">
              <Link
                to="/"
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}
              >
                <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>&larr;</span> <span>Back to Storefront</span>
              </Link>
              <span className="badge badge-warning" id="pendingOrdersBadge" style={{ display: 'none' }}>
                0 Pending
              </span>
              <div className="admin-user-pill">
                <span className="admin-avatar">LT</span>
                <span>Administrator</span>
              </div>
            </div>
          </header>

          <div className="admin-body">
            {/* TAB 1: EXECUTIVE OVERVIEW */}
            <section className="admin-tab-pane" id="overviewTab">
              <div className="metrics-row reveal-stagger">
                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Total Net Revenue</span>
                    <div className="metric-icon-wrap icon-forest">₹</div>
                  </div>
                  <div className="metric-value" id="metricTotalRevenue">₹0</div>
                  <div className="metric-meta">
                    <span className="meta-up">▲ 14.8%</span> vs prior cycle
                  </div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Orders Processed</span>
                    <div className="metric-icon-wrap icon-lavender">🛍️</div>
                  </div>
                  <div className="metric-value" id="metricTotalOrders">0</div>
                  <div className="metric-meta">Across 3 Artisan Houses</div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Inventory On Hand</span>
                    <div className="metric-icon-wrap icon-sage">📦</div>
                  </div>
                  <div className="metric-value" id="metricTotalUnits">0 units</div>
                  <div className="metric-meta">Physical Stock Audit</div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">LIFO Valuation</span>
                    <div className="metric-icon-wrap icon-amber">📑</div>
                  </div>
                  <div className="metric-value" id="metricLifoValuation">₹0</div>
                  <div className="metric-meta">Last In, First Out Method</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="admin-panel reveal-slide-up">
                  <div className="panel-header">
                    <h2 className="panel-title">Recent Storefront Orders</h2>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => window.limetreeAdmin?.switchTab('orders')}
                    >
                      View All &rarr;
                    </button>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Customer</th>
                          <th>Amount</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody id="overviewRecentOrdersTbody"></tbody>
                    </table>
                  </div>
                </div>

                <div className="admin-panel reveal-slide-up">
                  <div className="panel-header">
                    <h2 className="panel-title">Low Stock Alerts (&le; 5 units)</h2>
                  </div>
                  <div id="overviewLowStockList"></div>
                </div>
              </div>
            </section>

            {/* TAB 2: PRODUCT CATALOG */}
            <section className="admin-tab-pane" id="productsTab" style={{ display: 'none' }}>
              <div className="admin-panel">
                <div className="panel-header">
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flex: 1, maxWidth: '600px' }}>
                    <input
                      type="text"
                      id="adminProductSearch"
                      className="form-control"
                      placeholder="Search by name, SKU, or category..."
                      style={{ maxWidth: '320px' }}
                    />
                    <select id="adminProductFilterBusiness" className="form-control" style={{ maxWidth: '200px' }}>
                      <option value="all">All 3 Houses</option>
                      <option value="riyaa-trends">Riyaa Trends (Fashion)</option>
                      <option value="glow-home">Glow Home (Candles)</option>
                      <option value="earkart">Earkart (Jewellery)</option>
                    </select>
                  </div>

                  <button
                    className="btn btn-primary"
                    onClick={() => window.limetreeAdmin?.openNewProductModal()}
                  >
                    + Add Artisan Product
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Visual</th>
                        <th>Product &amp; SKU</th>
                        <th>House</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Inventory</th>
                        <th>Status</th>
                        <th>Management</th>
                      </tr>
                    </thead>
                    <tbody id="adminProductsTbody"></tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* TAB 3: BULK CSV UPLOAD */}
            <section className="admin-tab-pane" id="bulkUploadTab" style={{ display: 'none' }}>
              <div className="admin-panel" style={{ padding: '2rem' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '1.5rem',
                    flexWrap: 'wrap',
                    gap: '1rem',
                  }}
                >
                  <div>
                    <h2 className="panel-title" style={{ fontSize: '1.3rem' }}>
                      Bulk CSV Catalog Ingestion
                    </h2>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', marginTop: '0.3rem' }}>
                      Rapidly onboard or replenish products across Riyaa Trends, Glow Home, and Earkart using a clean
                      CSV format.
                    </p>
                  </div>
                  <button
                    className="btn btn-secondary"
                    onClick={() => window.limetreeAdmin?.downloadCsvTemplate()}
                  >
                    📥 Download CSV Template
                  </button>
                </div>

                <div className="upload-drop-zone" id="csvDropZone">
                  <div className="upload-icon">📄</div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>Drag &amp; Drop your Product CSV here</h3>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    Supports UTF-8 CSV with valid business identifiers
                  </p>
                  <button className="btn btn-primary btn-sm">Browse Local Files</button>
                  <input type="file" id="csvFileInput" accept=".csv" style={{ display: 'none' }} />
                </div>

                <div id="csvPreviewContainer" className="import-preview-box" style={{ display: 'none' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem',
                    }}
                  >
                    <div className="import-stats">
                      <span className="stat-valid" id="csvValidCount">0 Valid Rows</span>
                      <span className="stat-invalid" id="csvInvalidCount">0 Invalid Rows</span>
                    </div>
                    <button
                      className="btn btn-primary"
                      id="csvExecuteImportBtn"
                      onClick={() => window.limetreeAdmin?.executeCsvImport()}
                    >
                      Execute Catalog Import
                    </button>
                  </div>

                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Business</th>
                          <th>Product Name</th>
                          <th>SKU</th>
                          <th>Base Price</th>
                          <th>Initial Stock</th>
                          <th>Validation</th>
                        </tr>
                      </thead>
                      <tbody id="csvPreviewTbody"></tbody>
                    </table>
                  </div>
                </div>
              </div>
            </section>

            {/* TAB 4: INVENTORY & LIFO VALUATION */}
            <section className="admin-tab-pane" id="inventoryTab" style={{ display: 'none' }}>
              <div className="metrics-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">LIFO Valuation Portfolio</span>
                    <div className="metric-icon-wrap icon-forest">📑</div>
                  </div>
                  <div className="metric-value" id="lifoTotalValuationDisplay">₹0</div>
                  <div className="metric-meta">Assessed on Last In, First Out Acquisition Costs</div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Total Monitored Physical Units</span>
                    <div className="metric-icon-wrap icon-sage">📦</div>
                  </div>
                  <div className="metric-value" id="lifoTotalUnitsDisplay">0 units</div>
                  <div className="metric-meta">Active unallocated warehouse stock</div>
                </div>
              </div>

              <div className="admin-panel">
                <div className="panel-header">
                  <div>
                    <h2 className="panel-title">LIFO Inventory Batches &amp; Cost Analysis</h2>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                      When orders are fulfilled, the cost of goods sold (COGS) is deducted from the most recently
                      received batch first.
                    </div>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Batch ID</th>
                        <th>Inward Date</th>
                        <th>SKU Code</th>
                        <th>Units Inward</th>
                        <th>Units Remaining</th>
                        <th>Unit Cost</th>
                        <th>LIFO Valuation</th>
                      </tr>
                    </thead>
                    <tbody id="lifoBatchesTbody"></tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* TAB 5: ORDERS & FULFILLMENT */}
            <section className="admin-tab-pane" id="ordersTab" style={{ display: 'none' }}>
              <div className="admin-panel">
                <div className="panel-header">
                  <h2 className="panel-title">Customer Orders &amp; Logistics Tracking</h2>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => window.limetreeAdmin?.exportOrdersCsv()}
                  >
                    📥 Export Orders CSV
                  </button>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Order &amp; Invoice</th>
                        <th>Timestamp</th>
                        <th>Customer</th>
                        <th>Amount &amp; Gateway</th>
                        <th>Fulfillment Status</th>
                        <th>Tracking / Courier</th>
                        <th>Invoice</th>
                      </tr>
                    </thead>
                    <tbody id="adminOrdersTbody"></tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* TAB 6: RETURNS MANAGEMENT */}
            <section className="admin-tab-pane" id="returnsTab" style={{ display: 'none' }}>
              <div className="admin-panel">
                <div className="panel-header">
                  <div>
                    <h2 className="panel-title">7-Day Customer Return Concierge</h2>
                    <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>
                      Review customer return requests, inspect reasons, initiate refunds, and restock units into active
                      catalog.
                    </p>
                  </div>
                </div>

                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Return ID</th>
                        <th>Order Ref</th>
                        <th>Customer</th>
                        <th>Reason &amp; Notes</th>
                        <th>Refund Value</th>
                        <th>Status</th>
                        <th>Concierge Action</th>
                      </tr>
                    </thead>
                    <tbody id="adminReturnsTbody"></tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* TAB 7: FINANCIAL REPORTS */}
            <section className="admin-tab-pane" id="reportsTab" style={{ display: 'none' }}>
              <div className="metrics-row" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Riyaa Trends Revenue</span>
                    <div className="metric-icon-wrap icon-forest">👗</div>
                  </div>
                  <div className="metric-value" id="reportRiyaaRevenue">₹0</div>
                  <div className="metric-meta">Apparel &amp; Tailored Wear</div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Glow Home Revenue</span>
                    <div className="metric-icon-wrap icon-lavender">🕯️</div>
                  </div>
                  <div className="metric-value" id="reportGlowRevenue">₹0</div>
                  <div className="metric-meta">Botanical Aromas &amp; Candles</div>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-label">Earkart Revenue</span>
                    <div className="metric-icon-wrap icon-sage">✨</div>
                  </div>
                  <div className="metric-value" id="reportEarkartRevenue">₹0</div>
                  <div className="metric-meta">Handcrafted Ear Studs</div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div className="admin-panel">
                  <div className="panel-header">
                    <h2 className="panel-title">Statutory GST Collections (India)</h2>
                  </div>
                  <div style={{ padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <span>Central GST (CGST):</span>
                      <strong id="reportCgstTotal">₹0.00</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <span>State GST (SGST / UTGST):</span>
                      <strong id="reportSgstTotal">₹0.00</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                      <span>Integrated GST (IGST - Inter-state):</span>
                      <strong id="reportIgstTotal">₹0.00</strong>
                    </div>
                    <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '1rem' }}>
                      Compliant with HSN: 610910 (Apparel 5%/12%), 340600 (Candles 18%), and 711790 (Fashion Jewellery 3%).
                    </p>
                  </div>
                </div>

                <div className="admin-panel">
                  <div className="panel-header">
                    <h2 className="panel-title">System Audit Log Trail</h2>
                  </div>
                  <div id="adminAuditLogsList" style={{ maxHeight: '280px', overflowY: 'auto' }}></div>
                </div>
              </div>
            </section>

            {/* TAB 8: STORE SETTINGS */}
            <section className="admin-tab-pane" id="settingsTab" style={{ display: 'none' }}>
              <div className="admin-panel" style={{ padding: '2rem', maxWidth: '800px' }}>
                <h2 className="panel-title" style={{ marginBottom: '1.5rem' }}>Store Platform Configuration</h2>

                <div className="form-grid">
                  <div className="form-group full-width">
                    <label className="form-label">Storefront Name</label>
                    <input type="text" id="settingStoreName" className="form-control" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">GSTIN Identification</label>
                    <input type="text" id="settingGstin" className="form-control" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Free Domestic Shipping Threshold (₹)</label>
                    <input type="number" id="settingThreshold" className="form-control" />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Low Stock Warning Level</label>
                    <input type="number" id="settingLowStockThreshold" className="form-control" />
                  </div>

                  <div
                    className="form-group"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '0.75rem', marginTop: '1rem' }}
                  >
                    <input
                      type="checkbox"
                      id="settingHideOutOfStock"
                      style={{ width: '18px', height: '18px', accentColor: 'var(--color-primary)' }}
                    />
                    <label htmlFor="settingHideOutOfStock" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                      Automatically hide zero-stock items on storefront
                    </label>
                  </div>

                  <div className="form-group full-width" style={{ marginTop: '1.5rem' }}>
                    <button
                      className="btn btn-primary btn-lg"
                      onClick={() => window.limetreeAdmin?.saveSettingsFromForm()}
                    >
                      Save Configuration
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      <div className="modal-overlay" id="productFormModal">
        <div className="modal-container" style={{ maxWidth: '780px' }}>
          <button
            className="modal-close-btn"
            onClick={() => window.limetreeAdmin?.closeModal('productFormModal')}
          >
            &times;
          </button>
          <div style={{ padding: '2rem' }}>
            <h2 id="productFormModalTitle" style={{ fontSize: '1.3rem', marginBottom: '1.5rem', color: 'var(--color-primary-dark)' }}>
              Add New Artisan Product
            </h2>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Artisan House</label>
                <select id="productFormBusiness" className="form-control">
                  <option value="riyaa-trends">Riyaa Trends (Clothing &amp; Fashion)</option>
                  <option value="glow-home">Glow Home (Scented Candles &amp; Aromas)</option>
                  <option value="earkart">Earkart (Ear Studs &amp; Fine Accents)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <input
                  type="text"
                  id="productFormCategory"
                  className="form-control"
                  placeholder="e.g. t-shirts, scented-candles, ear-studs"
                />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Product Name</label>
                <input
                  type="text"
                  id="productFormName"
                  className="form-control"
                  placeholder="e.g. Forest Mist Relaxed Organic Cotton T-Shirt"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Base Price (₹)</label>
                <input type="number" id="productFormBasePrice" className="form-control" placeholder="999" />
              </div>

              <div className="form-group">
                <label className="form-label">Sale Price (₹, optional)</label>
                <input
                  type="number"
                  id="productFormSalePrice"
                  className="form-control"
                  placeholder="Leave blank if not on sale"
                />
              </div>

              <div className="form-group">
                <label className="form-label">HSN Code</label>
                <input type="text" id="productFormHsn" className="form-control" placeholder="e.g. 610910" />
              </div>

              <div className="form-group">
                <label className="form-label">Customer Rating</label>
                <input type="number" step="0.1" id="productFormRating" className="form-control" defaultValue="4.8" />
              </div>

              <div className="form-group full-width">
                <label className="form-label">Product Description</label>
                <textarea
                  id="productFormDescription"
                  className="form-control"
                  rows={3}
                  placeholder="Craftsmanship details, materials, and artisan care notes..."
                ></textarea>
              </div>

              <div className="form-group full-width">
                <label className="form-label">Image URLs (One per line)</label>
                <textarea
                  id="productFormImages"
                  className="form-control"
                  rows={3}
                  placeholder="assets/riyaa-trends/IMG-20260222-WA0041.jpg (one path per line)"
                ></textarea>
              </div>

              <div className="form-group full-width">
                <label className="form-label">Inventory Variants &amp; Initial Stock</label>
                <div id="productFormVariantsContainer"></div>
              </div>

              <div className="form-group">
                <label className="form-label">Catalog Status</label>
                <select id="productFormStatus" className="form-control">
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="form-group full-width" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  className="btn btn-secondary"
                  onClick={() => window.limetreeAdmin?.closeModal('productFormModal')}
                >
                  Cancel
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => window.limetreeAdmin?.saveProductFromForm()}
                >
                  Save Product
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VARIANT STOCK ADJUSTMENT MODAL */}
      <div className="modal-overlay" id="stockAdjustmentModal">
        <div className="modal-container" style={{ maxWidth: '580px' }}>
          <button
            className="modal-close-btn"
            onClick={() => window.limetreeAdmin?.closeModal('stockAdjustmentModal')}
          >
            &times;
          </button>
          <div style={{ padding: '2rem' }}>
            <h2 id="stockModalTitle" style={{ fontSize: '1.25rem', marginBottom: '1.2rem', color: 'var(--color-primary-dark)' }}>
              Stock Adjustment
            </h2>

            <div id="stockModalVariantsContainer" style={{ marginBottom: '1.5rem' }}></div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label">Mandatory Reason for Stock Correction</label>
              <input
                type="text"
                id="stockAdjustmentReason"
                className="form-control"
                defaultValue="Physical Stock Audit Verification"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                className="btn btn-secondary"
                onClick={() => window.limetreeAdmin?.closeModal('stockAdjustmentModal')}
              >
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={() => window.limetreeAdmin?.saveStockAdjustmentFromModal()}
              >
                Apply Stock Changes
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TAX INVOICE MODAL */}
      <div className="modal-overlay" id="invoiceModal">
        <div className="modal-container" style={{ maxWidth: '860px', background: '#FFFFFF' }}>
          <button className="modal-close-btn no-print" onClick={closeInvoiceModal}>
            &times;
          </button>
          <div id="invoiceModalBody"></div>
        </div>
      </div>
    </>
  );
}
