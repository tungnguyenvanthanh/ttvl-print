'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { Sublimation3DCanvas } from './Sublimation3DCanvas';
import { Sublimation25DFallback } from './Sublimation25DFallback';

interface HeroPhaseInfo {
  index: number;
  code: string;
  shortLabel: string;
  title: string;
  description: string;
  specLine: string;
  targetProgress: number;
}

const HERO_PHASES: HeroPhaseInfo[] = [
  {
    index: 0,
    code: '01',
    shortLabel: 'In Chuyển Nhiệt',
    title: 'In bản giấy Epson SC-F530 chuẩn màu 99%',
    description:
      'Đầu phun PrecisionCore phun mực UltraChrome DS 2400 DPI lên giấy chuyển nhiệt, tái hiện sắc hoàng hôn và sông Sài Gòn mịn màng từng dải chuyển sắc.',
    specLine: 'Epson SC-F530 · 2400 × 1200 DPI · Mực UltraChrome DS',
    targetProgress: 0.14,
  },
  {
    index: 1,
    code: '02',
    shortLabel: 'Căn Chỉnh Phôi',
    title: 'Định vị chính xác trên phôi áo Polo trắng',
    description:
      'Bản in Sài Gòn Skyline được căn tâm ngực trên phôi áo Polo vải cá sấu Poly 220gsm viền cổ sọc đỏ-đen, sẵn sàng bước vào chu trình thăng hoa.',
    specLine: 'Vải Cá Sấu Poly 220gsm · Sai số căn lề < 0.5mm',
    targetProgress: 0.42,
  },
  {
    index: 2,
    code: '03',
    shortLabel: 'Ép Nhiệt 200°C',
    title: 'Ép nhiệt phẳng 200°C thăng hoa sâu vào sợi vải',
    description:
      'Máy ép nhiệt phẳng 40×60cm với đệm silicone đỏ nén đều áp lực trong 45 giây; phân tử mực hóa khí thẩm thấu vĩnh viễn vào lõi sợi mà không cộm tay.',
    specLine: 'Máy ép phẳng 40×60cm · 200°C · 45 giây · Đệm Silicone đỏ',
    targetProgress: 0.68,
  },
  {
    index: 3,
    code: '04',
    shortLabel: 'Thành Phẩm',
    title: 'Bùng nổ sắc màu — Hoàn thiện áo Polo Sài Gòn',
    description:
      'Mâm ép mở ra, để lộ thành phẩm áo Polo sắc nét, bền màu qua hàng trăm lần giặt. Di chuyển chuột để xoay nhẹ bề mặt thành phẩm ngay trong không gian 3D.',
    specLine: 'Epson UltraChrome DS · 200°C · 45s · Chuẩn Màu 99%',
    targetProgress: 0.94,
  },
];

class WebGLErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function SublimationHeroSection() {
  const { resolvedTheme } = useTheme();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollProgressRef = useRef(0.08);

  const [activePhase, setActivePhase] = useState(0);
  const [progressPct, setProgressPct] = useState(8);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / maxScrollable));
      scrollProgressRef.current = raw;

      const pct = Math.round(raw * 100);
      setProgressPct((prev) => (prev === pct ? prev : pct));

      const nextPhase = raw < 0.25 ? 0 : raw < 0.55 ? 1 : raw < 0.80 ? 2 : 3;
      setActivePhase((prev) => (prev === nextPhase ? prev : nextPhase));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const jumpToPhase = useCallback((phase: HeroPhaseInfo) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const maxScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = sectionTop + phase.targetProgress * maxScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, []);

  const scrollToQuote = () => {
    const target = document.getElementById('bao-gia');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const currentInfo = HERO_PHASES[activePhase] ?? HERO_PHASES[0];

  return (
    <section
      id="quy-trinh-3d"
      ref={sectionRef}
      className="relative h-[350vh] w-full border-b border-[#263344]/12 dark:border-white/10"
    >
      {/* Sticky full-viewport 3D stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background 3D WebGL Canvas (with 2.5D resilient fallback) */}
        <div className="absolute inset-0">
          {webglFailed ? (
            <Sublimation25DFallback activePhase={activePhase} />
          ) : (
            <WebGLErrorBoundary fallback={<Sublimation25DFallback activePhase={activePhase} />}>
              <Sublimation3DCanvas
                scrollProgressRef={scrollProgressRef}
                resolvedTheme={resolvedTheme}
                onWebGLError={handleWebGLError}
              />
            </WebGLErrorBoundary>
          )}
        </div>

        {/* Subtle Architectural Registration Corner Marks (crisp on dark 3D stage) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-20 bottom-6 hidden lg:block"
        >
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-white/25" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-white/25" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/25" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/25" />
        </div>

        {/* Top-Left Architectural Hero Editorial Header (unobtrusive, leaves center 3D model clear) */}
        <div className="pointer-events-none absolute inset-x-0 top-[78px] sm:top-20 z-10 px-3.5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3 lg:gap-4">
            <div className="pointer-events-auto w-full max-w-md bg-[#F8FAFC]/92 dark:bg-[#111827]/90 border border-[#263344]/12 dark:border-white/12 rounded-xl p-3 sm:p-5">
              <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <span className="font-mono-tabular text-[#F37021] font-semibold shrink-0">
                    {currentInfo.code} / 04
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">Xưởng In Chuyển Nhiệt TP.HCM</span>
                </div>
                <span className="sm:hidden font-mono-tabular text-[11px] text-[#64748B] dark:text-[#94A3B8] shrink-0">
                  {progressPct}%
                </span>
              </div>

              <h1
                className="mt-1.5 sm:mt-2 font-display font-bold tracking-tight text-[#263344] dark:text-white leading-[1.15] sm:leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.2rem, 2.75vw, 2.5rem)',
                  textWrap: 'balance',
                }}
              >
                {activePhase === 0
                  ? 'Thiết Kế & In Chuyển Nhiệt Chuẩn Màu Xưởng'
                  : currentInfo.title}
              </h1>

              <p className="mt-1.5 sm:mt-2.5 text-xs sm:text-sm leading-relaxed text-[#475569] dark:text-[#CBD5E1] line-clamp-2 sm:line-clamp-none">
                {currentInfo.description}
              </p>

              <div className="mt-2.5 sm:mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={scrollToQuote}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Tính báo giá ngay</span>
                  <ArrowDownRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <span className="hidden sm:inline text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                  Cuộn để xem quy trình ({progressPct}%)
                </span>
              </div>

              {/* Compact inline Phase 4 specs on mobile/tablet so it never collides with bottom scrubber */}
              {activePhase === 3 && (
                <div className="lg:hidden mt-2.5 pt-2 border-t border-[#F37021]/25">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#F37021]">
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span>Thông số thành phẩm Saigon Polo</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-3 gap-2 text-left">
                    <div>
                      <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">Hệ mực</div>
                      <div className="text-[11px] font-semibold text-[#263344] dark:text-white truncate">
                        UltraChrome DS
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">Ép nhiệt</div>
                      <div className="text-[11px] font-mono-tabular font-semibold text-[#263344] dark:text-white">
                        200°C · 45s
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8]">Độ chuẩn</div>
                      <div className="text-[11px] font-mono-tabular font-semibold text-[#F37021]">
                        Chuẩn 99%
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Phase 4 Technical Proof Callouts (separate top-right plate on desktop) */}
            {activePhase === 3 && (
              <div className="hidden lg:block pointer-events-auto self-start bg-[#FFFFFF]/94 dark:bg-[#1A2332]/92 border border-[#F37021]/35 rounded-xl px-4 py-3.5 max-w-xs">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#F37021]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Thông số thành phẩm Saigon Polo</span>
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-3 text-left border-t border-[#263344]/10 dark:border-white/10 pt-2.5">
                  <div>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Hệ mực</div>
                    <div className="text-xs font-semibold text-[#263344] dark:text-white mt-0.5">
                      UltraChrome DS
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Ép nhiệt</div>
                    <div className="text-xs font-mono-tabular font-semibold text-[#263344] dark:text-white mt-0.5">
                      200°C · 45s
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Độ chuẩn</div>
                    <div className="text-xs font-mono-tabular font-semibold text-[#F37021] mt-0.5">
                      Chuẩn 99%
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Unified Collapsible Bottom Phase Scrubber Dock (solid/rgba surface — no backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-3.5 sm:bottom-5 z-20 flex flex-col items-start sm:items-center pl-3.5 pr-[74px] sm:px-6">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-md bg-[#FFFFFF]/94 dark:bg-[#1A2332]/94 border border-[#263344]/15 dark:border-white/15 text-[10px] sm:text-[11px] font-medium text-[#263344] dark:text-[#E2E8F0] hover:border-[#F37021] transition-colors cursor-pointer whitespace-nowrap"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Mở thanh tiến trình 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Thu gọn để xem toàn cảnh 3D</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full max-w-[820px] rounded-xl bg-[#FFFFFF]/95 dark:bg-[#162030]/95 border border-[#263344]/15 dark:border-white/14 p-2 sm:p-3 shadow-sm">
              {/* Thin continuous progress track */}
              <div className="h-1 w-full rounded-full bg-[#E2E8F0] dark:bg-white/10 overflow-hidden mb-2 sm:mb-2.5">
                <div
                  className="h-full bg-[#F37021] transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.03, progressPct / 100)})` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 sm:gap-1.5">
                {HERO_PHASES.map((phase) => {
                  const isActive = activePhase === phase.index;
                  return (
                    <button
                      key={phase.code}
                      type="button"
                      onClick={() => jumpToPhase(phase)}
                      className={`text-left px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg transition-colors cursor-pointer border ${
                        isActive
                          ? 'bg-[#263344] dark:bg-[#F37021] text-white border-transparent'
                          : 'bg-transparent text-[#475569] dark:text-[#CBD5E1] border-transparent hover:bg-[#F1F5F9] dark:hover:bg-white/8'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                        <span
                          className={`text-[10px] sm:text-[11px] font-mono-tabular font-semibold shrink-0 ${
                            isActive ? 'text-[#FF8C42] dark:text-white/90' : 'text-[#F37021]'
                          }`}
                        >
                          {phase.code}
                        </span>
                        <span className="text-[11px] sm:text-xs font-semibold truncate">
                          {phase.shortLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex mt-2 pt-2 border-t border-[#263344]/10 dark:border-white/10 flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                <span className="font-mono-tabular">{currentInfo.specLine}</span>
                <span>Nhấp từng giai đoạn hoặc cuộn trang</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
