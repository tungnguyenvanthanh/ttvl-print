import React from 'react';
import { AtelierHeader } from '@/components/layout/AtelierHeader';
import { AtelierFooter } from '@/components/layout/AtelierFooter';
import { AmbientAtelierMotion } from '@/components/motion/AmbientAtelierMotion';
import { SublimationHeroSection } from '@/components/hero/SublimationHeroSection';
import { QuoteCalculatorSection } from '@/components/sections/QuoteCalculatorSection';
import { PortfolioShowcaseSection } from '@/components/sections/PortfolioShowcaseSection';
import { BrandColorLabSection } from '@/components/sections/BrandColorLabSection';
import { OrderPreflightSection } from '@/components/sections/OrderPreflightSection';
import { ToastContainer } from '@/components/ui/ToastContainer';

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#111827] text-[#1E293B] dark:text-[#F8FAFC] atelier-grid-bg">
      <AtelierHeader />
      <AmbientAtelierMotion />

      <main className="relative z-10">
        {/* 350vh Pinned 3D Sublimation Scrollytelling Hero */}
        <SublimationHeroSection />

        {/* Section 1: Bảng Tính Báo Giá In Nhanh Thời Gian Thực */}
        <QuoteCalculatorSection />

        {/* Section 2: Thư Viện Ấn Phẩm & Thiết Bị Xưởng Tương Tác */}
        <PortfolioShowcaseSection />

        {/* Section 3: Trình Diễn Bảng Màu Chuẩn Thương Hiệu & WCAG Lab */}
        <BrandColorLabSection />

        {/* Section 4: Gửi File Thiết Kế & Đặt In Nhanh (Preflight + Printable Quote) */}
        <OrderPreflightSection />
      </main>

      <AtelierFooter />
      <ToastContainer />
    </div>
  );
}
