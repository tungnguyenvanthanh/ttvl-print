import React from 'react';
import { AtelierHeader } from '@/components/layout/AtelierHeader';
import { AtelierFooter } from '@/components/layout/AtelierFooter';
import { AmbientAtelierMotion } from '@/components/motion/AmbientAtelierMotion';
import KineticMarqueeDivider from '@/components/motion/KineticMarqueeDivider';
import { SublimationHeroSection } from '@/components/hero/SublimationHeroSection';
import { Mug3DStudio } from '@/components/mug-studio/Mug3DStudio';
import { MetalPrintVideoStudio } from '@/components/sections/MetalPrintVideoStudio';
import { CanvasBagShowcase } from '@/components/sections/CanvasBagShowcase';
import { QuoteCalculatorSection } from '@/components/sections/QuoteCalculatorSection';
import { PortfolioShowcaseSection } from '@/components/sections/PortfolioShowcaseSection';
import { BrandColorLabSection } from '@/components/sections/BrandColorLabSection';
import { OrderPreflightSection } from '@/components/sections/OrderPreflightSection';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { FloatingContactDock } from '@/components/ui/FloatingContactDock';

export default function HomePage() {
  return (
    <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#111827] text-[#1E293B] dark:text-[#F8FAFC] atelier-grid-bg">
      <AtelierHeader />
      <AmbientAtelierMotion />

      <main className="relative z-10">
        {/* 350vh Pinned 3D Sublimation Scrollytelling Hero */}
        <SublimationHeroSection />

        {/* Dual Counter-Scrolling Kinetic Ribbon Divider */}
        <KineticMarqueeDivider variant="sublimation" />

        {/* Section 1: Bảng Tính Báo Giá In Nhanh Thời Gian Thực + Live 3D Visualizer */}
        <QuoteCalculatorSection />

        {/* Kinetic Craft Ribbon Divider */}
        <KineticMarqueeDivider variant="craft" />

        {/* Centerpiece 320vh Pinned 3D Ceramic Mug Sublimation Studio */}
        <Mug3DStudio />

        {/* Creative Showcase A: Xưởng Tranh Nhôm Thăng Hoa HD (Dual Video + Metallic Light Shader) */}
        <MetalPrintVideoStudio />

        {/* Creative Showcase B: Túi Vải Canvas 340gsm Doanh Nghiệp (3D 2-Sided Flipper + Macro Fabric Loupe) */}
        <CanvasBagShowcase />

        {/* Section 2: Thư Viện Ấn Phẩm 3D Tilt & Thiết Bị Xưởng Tương Tác */}
        <PortfolioShowcaseSection />

        {/* Kinetic Atelier Ribbon Divider */}
        <KineticMarqueeDivider variant="atelier" />

        {/* Section 3: Trình Diễn Bảng Màu Chuẩn Thương Hiệu 3D Flip & WCAG Lab */}
        <BrandColorLabSection />

        {/* Section 4: Gửi File Thiết Kế (Laser Preflight) & Đặt In Nhanh */}
        <OrderPreflightSection />
      </main>

      <AtelierFooter />
      <ToastContainer />
      <FloatingContactDock />
    </div>
  );
}
