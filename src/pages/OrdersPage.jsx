import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StorefrontLayout from '../components/StorefrontLayout';
import { orderService } from '../services/orderService';
import '../styles/orders.css';

export default function OrdersPage() {
  const [searchParams] = useSearchParams();
  const [orders, setOrders] = useState([]);
  const [returns, setReturns] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [openTracking, setOpenTracking] = useState({});
  const [openReturns, setOpenReturns] = useState({});
  const [returnReasons, setReturnReasons] = useState({});
  const [returnNotes, setReturnNotes] = useState({});
  const [deleteOrderId, setDeleteOrderId] = useState(null);

  const loadData = useCallback(async () => {
    const [allOrders, allReturns] = await Promise.all([
      orderService.getOrders(),
      orderService.getReturns(),
    ]);
    setOrders(allOrders);
    setReturns(allReturns);
  }, []);

  useEffect(() => {
    // Cleanse legacy sample orders just like the original orders.html
    try {
      const existing = window.limetreeStorage?.getOrders() || [];
      const cleaned = existing.filter(
        (o) => o.orderId !== 'LT-2026-8812' && o.orderId !== 'LT-2026-8805' && !o.isSampleOrder
      );
      if (cleaned.length !== existing.length) {
        localStorage.setItem('limetree_orders_v2', JSON.stringify(cleaned));
      }
    } catch {
      // ignore storage errors
    }

    const qId = searchParams.get('orderId');
    if (qId) {
      setSearchTerm(qId);
      setOpenTracking((prev) => ({ ...prev, [qId]: true }));
    }

    loadData();

    const handleUpdate = () => loadData();
    window.addEventListener('limetree:orders-updated', handleUpdate);
    window.addEventListener('limetree:returns-updated', handleUpdate);
    return () => {
      window.removeEventListener('limetree:orders-updated', handleUpdate);
      window.removeEventListener('limetree:returns-updated', handleUpdate);
    };
  }, [loadData, searchParams]);

  const stats = useMemo(() => {
    const inTransit = orders.filter(
      (o) => o.fulfillmentStatus === 'Shipped' || o.fulfillmentStatus === 'Processing'
    ).length;
    const delivered = orders.filter((o) => o.fulfillmentStatus === 'Delivered').length;
    const confirmed = orders.filter((o) => o.fulfillmentStatus === 'Confirmed').length;
    const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    return { total: orders.length, inTransit, delivered, confirmed, totalSpent };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    let list = orders;
    if (activeFilter === 'transit') {
      list = list.filter(
        (o) => o.fulfillmentStatus === 'Shipped' || o.fulfillmentStatus === 'Processing'
      );
    } else if (activeFilter === 'delivered') {
      list = list.filter((o) => o.fulfillmentStatus === 'Delivered');
    } else if (activeFilter === 'confirmed') {
      list = list.filter((o) => o.fulfillmentStatus === 'Confirmed');
    }

    const term = searchTerm.toLowerCase().trim();
    if (term) {
      list = list.filter((o) => {
        const matchId = (o.orderId || '').toLowerCase().includes(term);
        const matchInv = (o.invoiceNumber || '').toLowerCase().includes(term);
        const matchItems = (o.items || []).some((i) =>
          (i.productName || '').toLowerCase().includes(term)
        );
        const matchCustomer = (o.customer?.name || '').toLowerCase().includes(term);
        return matchId || matchInv || matchItems || matchCustomer;
      });
    }
    return list;
  }, [orders, activeFilter, searchTerm]);

  const toggleTracking = (orderId) => {
    setOpenTracking((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const toggleReturn = (orderId) => {
    setOpenReturns((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const handleBuyAgain = async (order) => {
    if (!order?.items?.length) return;
    let count = 0;
    for (const item of order.items) {
      try {
        await orderService.addToCart({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity || 1,
        });
        count++;
      } catch (err) {
        console.warn('Could not re-add item:', item.productName, err);
      }
    }
    if (count > 0) {
      window.limetreeStore?.showToast(
        `Added ${count} items from order ${order.orderId} to your bag!`,
        'success'
      );
      window.limetreeStore?.openCartDrawer();
    } else {
      window.limetreeStore?.showToast(
        'Sorry, items from this order are currently out of stock.',
        'error'
      );
    }
  };

  const handleSubmitReturn = async (e, order) => {
    e.preventDefault();
    try {
      const ret = await orderService.createReturnRequest({
        orderId: order.orderId,
        reason: returnReasons[order.orderId] || 'Size / Fit Issue',
        details: returnNotes[order.orderId] || 'Standard reverse pickup',
        items: order.items,
        refundAmount: order.totalAmount,
      });
      window.limetreeStore?.showToast(
        `Return request registered! Return ID: ${ret.returnId}. Our courier will coordinate pickup.`,
        'success'
      );
      setOpenReturns((prev) => ({ ...prev, [order.orderId]: false }));
      loadData();
    } catch (err) {
      window.limetreeStore?.showToast(err.message || 'Error creating return request.', 'error');
    }
  };

  const openDeleteModal = (orderId) => {
    setDeleteOrderId(orderId);
    document.body.style.overflow = 'hidden';
  };

  const closeDeleteModal = () => {
    setDeleteOrderId(null);
    document.body.style.overflow = '';
  };

  const executeDeleteOrder = async () => {
    if (!deleteOrderId) return;
    const id = deleteOrderId;
    const ok = await orderService.deleteOrder(id);
    closeDeleteModal();
    if (ok) {
      window.limetreeStore?.showToast(`Order ${id} deleted successfully.`, 'info');
      loadData();
    } else {
      window.limetreeStore?.showToast(`Failed to delete order ${id}.`, 'error');
    }
  };

  return (
    <StorefrontLayout
      bodyClass="orders-page"
      title="My Orders & Purchase History | LIMETREE"
      description="View your complete LIMETREE order history across Riyaa Trends, Glow Home, and Earkart. Track live delivery shipments, download official GST invoices, and request hassle-free returns."
      activeRoute="orders"
      businessFilter={null}
      searchPlaceholder="Search clothes, candles, studs..."
      wishlistMessage="Your saved wishlist items can be viewed in the catalog."
      footerMeta="GSTIN: 33AAAAA0000A1Z5 · 7-Day Hassle-Free Returns Active"
      showCoupon={false}
    >
      {/* PAGE HERO */}
      <section className="orders-hero">
        <div className="container">
          <div className="orders-hero-content reveal-slide-up" data-parallax="" data-parallax-speed="-0.06">
            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '2.5rem',
                marginBottom: '0.8rem',
                lineHeight: 1.2,
                color: 'var(--color-primary)',
              }}
            >
              My Orders &amp; Purchase History
            </h1>
            <p
              style={{
                fontSize: '1rem',
                color: 'var(--color-text-muted)',
                lineHeight: 1.6,
                maxWidth: '580px',
                margin: '0 auto',
              }}
            >
              Track live Delhivery &amp; BlueDart shipments, download statutory GST tax invoices, and initiate 7-day
              hassle-free returns across all three boutique houses.
            </p>

            {/* Stats Counter Strip */}
            <div className="orders-stats-bar" id="ordersStatsBar">
              <div className="orders-stat-item">
                <strong id="statTotalOrders">{stats.total}</strong>
                <span>Total Orders</span>
              </div>
              <div className="orders-stat-item">
                <strong id="statInTransit">{stats.inTransit}</strong>
                <span>In Transit</span>
              </div>
              <div className="orders-stat-item">
                <strong id="statDelivered">{stats.delivered}</strong>
                <span>Delivered</span>
              </div>
              <div className="orders-stat-item">
                <strong id="statTotalSpent">₹{Math.round(stats.totalSpent).toLocaleString('en-IN')}</strong>
                <span>Total Value</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN ORDER HISTORY CONTENT */}
      <main className="section-padding" style={{ background: 'var(--color-bg-surface)', minHeight: '60vh' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          {/* CONTROLS */}
          <div className="order-history-controls reveal-slide-up">
            <div className="order-filter-tabs">
              {[
                { key: 'all', label: `All Orders (${stats.total})` },
                { key: 'transit', label: `In Transit (${stats.inTransit})` },
                { key: 'delivered', label: `Delivered (${stats.delivered})` },
                { key: 'confirmed', label: `Confirmed (${stats.confirmed})` },
              ].map((tab) => (
                <button
                  key={tab.key}
                  className={`order-filter-pill${activeFilter === tab.key ? ' active' : ''}`}
                  data-filter={tab.key}
                  onClick={() => setActiveFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="order-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                id="orderSearchInput"
                placeholder="Search by Order ID or item..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoComplete="off"
              />
            </div>
          </div>

          {/* ORDER CARDS */}
          <div id="ordersCardsContainer" className="reveal-stagger">
            {filteredOrders.map((order) => {
              const orderDate = new Date(order.date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const statusClass = `status-${(order.fulfillmentStatus || 'confirmed').toLowerCase()}`;

              let stageIdx = 0;
              if (order.fulfillmentStatus === 'Confirmed') stageIdx = 1;
              else if (order.fulfillmentStatus === 'Processing') stageIdx = 2;
              else if (order.fulfillmentStatus === 'Shipped') stageIdx = 3;
              else if (order.fulfillmentStatus === 'Delivered') stageIdx = 4;

              let progressPercent = 10;
              if (stageIdx === 1) progressPercent = 35;
              else if (stageIdx === 2) progressPercent = 60;
              else if (stageIdx === 3) progressPercent = 85;
              else if (stageIdx >= 4) progressPercent = 100;

              const orderReturn = returns.find((r) => r.orderId === order.orderId);
              const trackingOpen = !!openTracking[order.orderId];
              const returnOpen = !!openReturns[order.orderId];

              return (
                <article className="order-card" id={`order-card-${order.orderId}`} key={order.orderId}>
                  <div className="order-card-header">
                    <div className="order-meta-group">
                      <div className="order-meta-item">
                        <span>Order Number</span>
                        <strong>{order.orderId}</strong>
                      </div>
                      <div className="order-meta-item">
                        <span>Order Date</span>
                        <strong>{orderDate}</strong>
                      </div>
                      <div className="order-meta-item">
                        <span>Total Amount</span>
                        <strong style={{ color: 'var(--color-primary-dark)' }}>
                          ₹{(order.totalAmount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </strong>
                      </div>
                      <div className="order-meta-item">
                        <span>Payment</span>
                        <strong style={{ color: 'var(--color-success)', fontSize: '0.88rem' }}>
                          ✓ {order.paymentStatus || 'Paid'}
                        </strong>
                      </div>
                    </div>

                    <div>
                      <span
                        className={`status-pill ${statusClass}`}
                        style={{ fontSize: '0.85rem', padding: '0.4rem 0.95rem' }}
                      >
                        ● {order.fulfillmentStatus || 'Confirmed'}
                      </span>
                    </div>
                  </div>

                  {orderReturn && (
                    <div
                      style={{
                        background: '#FEF7EE',
                        borderBottom: '1px solid #F5D3A3',
                        padding: '0.75rem 1.6rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        fontSize: '0.86rem',
                        color: '#8A4C03',
                      }}
                    >
                      <div>
                        <strong>🔄 Return Requested ({orderReturn.returnId}):</strong> {orderReturn.reason} — Status:{' '}
                        <strong>{orderReturn.status}</strong>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: '#A66311' }}>Reverse pickup in progress</span>
                    </div>
                  )}

                  <div className="order-card-body">
                    {(order.items || []).map((item, idx) => (
                      <div className="order-item-row" key={`${order.orderId}-${idx}`}>
                        <div className="order-item-info">
                          <img
                            src={
                              item.image
                                ? item.image.startsWith('/')
                                  ? item.image
                                  : `/${item.image}`
                                : '/assets/riyaa-trends/IMG-20260222-WA0041.jpg'
                            }
                            alt={item.productName}
                            className="order-item-thumb"
                          />
                          <div>
                            <div className="order-item-title">{item.productName}</div>
                            <div className="order-item-desc">
                              {item.variantLabel || 'Standard Variant'} · SKU: <code>{item.sku || 'N/A'}</code>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', marginTop: '0.25rem' }}>
                              Qty: {item.quantity} &times; ₹{(item.price || 0).toLocaleString('en-IN')}
                            </div>
                          </div>
                        </div>
                        <div className="order-item-price">
                          ₹
                          {((item.price || 0) * (item.quantity || 1)).toLocaleString('en-IN', {
                            minimumFractionDigits: 2,
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-logistics-strip">
                    <div>
                      <span style={{ color: 'var(--color-text-muted)' }}>Courier:</span>{' '}
                      <strong>{order.carrier || 'Delhivery Express Surface'}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-muted)' }}>Waybill (AWB):</span>{' '}
                      <code>{order.trackingNumber || 'DEL-882910482'}</code>
                    </div>
                    <div>
                      <span style={{ color: 'var(--color-text-muted)' }}>Shipping To:</span>{' '}
                      <strong>
                        {order.customer?.name || 'Valued Patron'}, {order.customer?.city || 'India'}
                      </strong>
                    </div>
                  </div>

                  {/* LIVE TRACKING DRAWER */}
                  <div className={`order-tracking-drawer${trackingOpen ? ' active' : ''}`}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <h4
                        style={{
                          fontFamily: 'var(--font-heading)',
                          fontSize: '1.15rem',
                          color: 'var(--color-primary-dark)',
                          margin: 0,
                        }}
                      >
                        Live Shipment Milestones
                      </h4>
                      <span style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
                        Estimated Delivery: <strong style={{ color: 'var(--color-success)' }}>Within 3-5 Business Days</strong>
                      </span>
                    </div>

                    <div className="tracking-stepper">
                      <div className="tracking-stepper-line">
                        <div className="tracking-stepper-progress" style={{ width: `${progressPercent}%` }}></div>
                      </div>
                      <div className={`tracking-step${stageIdx >= 0 ? ' completed' : ''}`}>
                        <div className="step-circle">✓</div>
                        <div className="step-label">Order Placed</div>
                      </div>
                      <div
                        className={`tracking-step${
                          stageIdx >= 1 ? (stageIdx === 1 ? ' current' : ' completed') : ''
                        }`}
                      >
                        <div className="step-circle">{stageIdx > 1 ? '✓' : '2'}</div>
                        <div className="step-label">Confirmed</div>
                      </div>
                      <div
                        className={`tracking-step${
                          stageIdx >= 2 ? (stageIdx === 2 ? ' current' : ' completed') : ''
                        }`}
                      >
                        <div className="step-circle">{stageIdx > 2 ? '✓' : '3'}</div>
                        <div className="step-label">Packaging</div>
                      </div>
                      <div
                        className={`tracking-step${
                          stageIdx >= 3 ? (stageIdx === 3 ? ' current' : ' completed') : ''
                        }`}
                      >
                        <div className="step-circle">{stageIdx > 3 ? '✓' : '4'}</div>
                        <div className="step-label">In Transit</div>
                      </div>
                      <div className={`tracking-step${stageIdx >= 4 ? ' completed' : ''}`}>
                        <div className="step-circle">{stageIdx >= 4 ? '✓' : '5'}</div>
                        <div className="step-label">Delivered</div>
                      </div>
                    </div>

                    <div
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--color-text-muted)',
                        background: '#FFFFFF',
                        padding: '0.8rem 1rem',
                        borderRadius: '6px',
                        border: '1px solid var(--color-border)',
                      }}
                    >
                      📍 Destination Address:{' '}
                      <strong>
                        {order.customer?.address || ''}, {order.customer?.city || ''}, {order.customer?.state || ''} —{' '}
                        {order.customer?.postalCode || order.customer?.pincode || ''}
                      </strong>
                    </div>
                  </div>

                  {/* RETURN FORM DRAWER */}
                  <div className={`return-form-drawer${returnOpen ? ' active' : ''}`}>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: '#7C4A03', marginBottom: '0.5rem' }}>
                      7-Day Concierge Return &amp; Exchange Request
                    </h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                      All items from Riyaa Trends, Glow Home, and Earkart qualify for 7-day hassle-free reverse pickup.
                    </p>
                    <form onSubmit={(e) => handleSubmitReturn(e, order)}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                            Reason for Return / Exchange
                          </label>
                          <select
                            required
                            value={returnReasons[order.orderId] || 'Size / Fit Issue'}
                            onChange={(e) =>
                              setReturnReasons((prev) => ({ ...prev, [order.orderId]: e.target.value }))
                            }
                            style={{
                              width: '100%',
                              padding: '0.55rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--color-border)',
                              fontSize: '0.85rem',
                            }}
                          >
                            <option value="Size / Fit Issue">Size / Fit Issue (Apparel)</option>
                            <option value="Fragrance Exchange">Fragrance Exchange (Candles)</option>
                            <option value="Defective / Damaged in Transit">Defective / Damaged in Transit</option>
                            <option value="Wrong Item Received">Wrong Item Received</option>
                            <option value="Changed Mind / Unopened Gift">Changed Mind / Unopened Gift</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                            Pickup Pincode &amp; Contact
                          </label>
                          <input
                            type="text"
                            value={`${order.customer?.phone || ''} (${order.customer?.postalCode || order.customer?.pincode || ''})`}
                            readOnly
                            style={{
                              width: '100%',
                              padding: '0.55rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--color-border)',
                              fontSize: '0.85rem',
                              background: '#F5F5F5',
                            }}
                          />
                        </div>
                      </div>
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                          Notes / Instructions for Courier
                        </label>
                        <input
                          type="text"
                          placeholder="Let us know how we can assist..."
                          value={returnNotes[order.orderId] || ''}
                          onChange={(e) =>
                            setReturnNotes((prev) => ({ ...prev, [order.orderId]: e.target.value }))
                          }
                          style={{
                            width: '100%',
                            padding: '0.55rem',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--color-border)',
                            fontSize: '0.85rem',
                          }}
                        />
                      </div>
                      <button type="submit" className="btn btn-primary btn-sm">
                        Submit Return Request
                      </button>
                    </form>
                  </div>

                  {/* FOOTER ACTIONS */}
                  <div className="order-card-footer">
                    <div className="order-actions-left">
                      <button className="btn btn-secondary btn-sm" onClick={() => toggleTracking(order.orderId)}>
                        🚚 Live Tracking
                      </button>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => window.limetreeStore?.openPrintableInvoice(order.orderId)}
                      >
                        📄 Tax Invoice
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={() => toggleReturn(order.orderId)}>
                        {orderReturn ? '✓ Return Filed' : '🔄 Return / Exchange'}
                      </button>
                    </div>

                    <div
                      className="order-actions-right"
                      style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}
                    >
                      <button
                        className="btn btn-sm delete-order-btn"
                        onClick={() => openDeleteModal(order.orderId)}
                        title="Delete this order from history"
                        style={{
                          color: '#B91C1C',
                          background: '#FFF5F5',
                          border: '1px solid #FCA5A5',
                          fontWeight: 600,
                          padding: '0.4rem 0.8rem',
                          borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer',
                          transition: 'all var(--transition-fast)',
                        }}
                      >
                        🗑️ Delete Order
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={() => handleBuyAgain(order)}>
                        🛒 Buy Again
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* EMPTY STATE */}
          {filteredOrders.length === 0 && (
            <div
              id="ordersEmptyState"
              style={{
                textAlign: 'center',
                padding: '4.5rem 1.5rem',
                background: '#FFFFFF',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <div style={{ fontSize: '3.5rem', marginBottom: '1rem', color: 'var(--color-accent-sage)' }}>🛍️</div>
              <h3
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '1.6rem',
                  color: 'var(--color-primary-dark)',
                  marginBottom: '0.5rem',
                }}
              >
                No Orders Placed Yet
              </h3>
              <p
                style={{
                  color: 'var(--color-text-muted)',
                  fontSize: '0.96rem',
                  maxWidth: '480px',
                  margin: '0 auto 1.8rem auto',
                  lineHeight: 1.6,
                }}
              >
                When you purchase from Riyaa Trends clothing, Glow Home candles, or Earkart jewellery, your orders and
                trackable shipments will appear here.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/" className="btn btn-primary btn-lg">
                  Explore Collective Catalog &rarr;
                </Link>
              </div>
            </div>
          )}

          {/* NEED HELP BANNER */}
          <div
            className="order-help-banner reveal-card"
            style={{
              marginTop: '2.5rem',
              padding: '1.5rem 1.8rem',
              background: 'var(--color-bg-base)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '1.5rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <h4
                style={{
                  fontFamily: 'var(--font-body)',
                  fontWeight: 700,
                  fontSize: '1.05rem',
                  color: 'var(--color-primary-dark)',
                  margin: '0 0 0.25rem 0',
                }}
              >
                📞 Need Immediate Support with Your Shipment?
              </h4>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.5 }}>
                Our direct customer concierge is available Mon – Sat (9:00 AM – 8:00 PM IST) to assist with returns,
                exchange, or delivery tracking.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <a
                href="tel:+918049201800"
                className="btn btn-primary btn-sm"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              >
                📞 Call +91 80 4920 1800
              </a>
              <a
                href="https://wa.me/919876543210?text=Hello%20Limetree%20Concierge,%20I%20have%20a%20question%20about%20my%20order."
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: '#185735',
                  color: '#FFFFFF',
                  borderColor: '#185735',
                }}
              >
                💬 WhatsApp Chat
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* DELETE ORDER CONFIRMATION MODAL */}
      <div className={`modal-overlay${deleteOrderId ? ' active' : ''}`} id="deleteConfirmModal">
        <div
          className="modal-container"
          style={{
            maxWidth: '440px',
            textAlign: 'center',
            padding: '2.2rem 1.8rem',
            background: '#FFFFFF',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <button className="modal-close-btn" onClick={closeDeleteModal} aria-label="Close Confirmation">
            &times;
          </button>
          <div style={{ fontSize: '2.8rem', lineHeight: 1, marginBottom: '0.8rem' }}>⚠️</div>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', color: '#991B1B', marginBottom: '0.6rem' }}>
            Delete Order?
          </h3>
          <p
            id="deleteConfirmMessage"
            style={{ fontSize: '0.92rem', color: 'var(--color-text-muted)', marginBottom: '1.6rem', lineHeight: 1.5 }}
          >
            Are you sure you want to permanently delete order <strong>{deleteOrderId}</strong> from your Order History?
            This action cannot be undone.
          </p>
          <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={closeDeleteModal} style={{ minWidth: '100px' }}>
              Cancel
            </button>
            <button
              className="btn"
              id="confirmDeleteActionBtn"
              onClick={executeDeleteOrder}
              style={{
                background: '#DC2626',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                padding: '0.55rem 1.3rem',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                minWidth: '120px',
              }}
            >
              Delete Order
            </button>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
