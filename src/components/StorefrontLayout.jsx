import React, { useEffect } from 'react';
import SiteHeader from './SiteHeader';
import MobileBrandPills from './MobileBrandPills';
import BotanicalBackground from './BotanicalBackground';
import SiteFooter from './SiteFooter';
import FloatingHelpline from './FloatingHelpline';
import CartDrawer from './CartDrawer';
import GlobalModals from './GlobalModals';

export default function StorefrontLayout({
  bodyClass,
  title,
  description,
  activeRoute,
  businessFilter = null,
  searchPlaceholder,
  wishlistMessage,
  footerMeta,
  showSizeChartLink = false,
  showCoupon = true,
  children,
}) {
  useEffect(() => {
    document.body.className = bodyClass || '';
    if (title) document.title = title;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', description);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    // Sync storefront engine and animations after React mounts this route DOM
    const timer = window.setTimeout(() => {
      window.limetreeStore?.syncRoute(businessFilter);
      window.limetreeAnimations?.refresh();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [bodyClass, title, description, businessFilter]);

  return (
    <>
      <SiteHeader
        activeRoute={activeRoute}
        searchPlaceholder={searchPlaceholder}
        wishlistMessage={wishlistMessage}
      />
      <MobileBrandPills activeRoute={activeRoute} />
      <BotanicalBackground />
      {children}
      <SiteFooter metaText={footerMeta} showSizeChartLink={showSizeChartLink} />
      <FloatingHelpline />
      <CartDrawer showCoupon={showCoupon} />
      <GlobalModals />
    </>
  );
}
