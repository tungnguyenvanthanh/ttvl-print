'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ChevronDown,
  ChevronUp,
  Orbit,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { MugArtworkPresetId, STUDIO_ASSETS } from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';
import { Mug3DCanvas } from './Mug3DCanvas';

interface MugStageInfo {
  index: number;
  code: string;
  shortLabel: string;
  title: string;
  description: string;
  telemetry: string;
  targetProgress: number;
}

const MUG_STAGES: MugStageInfo[] = [
  {
    index: 0,
    code: '01',
    shortLabel: 'Cuộn Giấy & Kapton',
    title: 'Cuộn giấy chuyển nhiệt 360° & cố định băng keo Kapton',
    description:
      'Bản in độ phân giải cao ôm sát thân ly sứ 11oz theo đường dẫn laser; hai dải băng keo chịu nhiệt Kapton màu hổ phách khóa mép chống xê dịch.',
    telemetry: 'Ly Sứ 11oz Men A+ · Dẫn hướng Laser · Băng keo Kapton 260°C',
    targetProgress: 0.14,
  },
  {
    index: 1,
    code: '02',
    shortLabel: 'Khóa Khuôn 185°C',
    title: 'Đưa ly vào khuôn ép silicone đỏ & kích hoạt bộ đếm LED',
    description:
      'Ly trượt vào khuôn ôm trụ bọc silicone đỏ, tay gạt trợ lực đỏ-đen ép chặt 360° trong khi màn hình LED số đếm ngược chính xác từ 180s về 000s ở 185°C.',
    telemetry: 'Máy Ép Ly Kỹ Thuật Số · 185°C · Đếm ngược 180s → 000s',
    targetProgress: 0.42,
  },
  {
    index: 2,
    code: '03',
    shortLabel: 'Thăng Hoa Mực',
    title: 'Sóng nhiệt #F37021 & phân tử mực thẩm thấu sâu lớp men',
    description:
      'Vòng sóng nhiệt quét dọc khuôn ép, hóa khí phân tử mực CMYK thẩm thấu vĩnh viễn vào lớp tráng polymer gốm sứ — không bong tróc khi rửa chén.',
    telemetry: 'Thăng hoa 185°C · Phân tử mực UltraChrome DS · Độ bền > 500 lượt rửa',
    targetProgress: 0.68,
  },
  {
    index: 3,
    code: '04',
    shortLabel: 'Cặp Ly Đôi 360°',
    title: 'Mở khuôn, bóc giấy & chiêm ngưỡng cặp ly đôi hoàn thiện',
    description:
      'Giấy chuyển nhiệt bung nhẹ thành vòng xoáy ánh kim cam #F37021, lộ diện cặp ly sứ bóng mịn. Kéo trực tiếp trên khung hình để xoay 360° kiểm tra độ bóng men.',
    telemetry: 'Kéo chuột xoay 360° · Men gốm bóng Clearcoat · Chuẩn màu 99%',
    targetProgress: 0.96,
  },
];

const ARTWORK_SWITCHER: Array<{
  id: MugArtworkPresetId;
  label: string;
  sub: string;
  thumb: string;
}> = [
  {
    id: 'liberation',
    label: 'Mẫu 1: Mừng Đại Lễ Giải Phóng',
    sub: 'Chibi kỷ niệm & Cờ đỏ Hồng Ngọc',
    thumb: STUDIO_ASSETS.mugLiberation,
  },
  {
    id: 'couple',
    label: 'Mẫu 2: Ly Đôi Anh Chiều – Bé Điệu',
    sub: 'Chân dung chibi couple áo yếm',
    thumb: STUDIO_ASSETS.mugCouple,
  },
];

class MugWebGLErrorBoundary extends React.Component<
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
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function Mug25DFallback({
  activeStage,
  preset,
}: {
  activeStage: number;
  preset: MugArtworkPresetId;
}) {
  const pairImage =
    preset === 'liberation' ? STUDIO_ASSETS.mugLiberation : STUDIO_ASSETS.mugCouple;
  const showMachine = activeStage === 1 || activeStage === 2;

  return (
    <div className="w-full h-full bg-[#0C1322] flex items-center justify-center p-8">
      <div className="relative w-full max-w-xl aspect-[4/3] rounded-2xl overflow-hidden border border-[#F37021]/40 bg-[#141E30]">
        <Image
          src={showMachine ? STUDIO_ASSETS.mugPress : pairImage}
          alt={showMachine ? 'Máy ép nhiệt ly sứ kỹ thuật số 360°' : 'Cặp ly sứ in chuyển nhiệt TNL'}
          fill
          referrerPolicy="no-referrer"
          className="object-contain p-6"
        />
      </div>
    </div>
  );
}

export function Mug3DStudio() {
  const { activeMugPreset, setActiveMugPreset } = useStudioWorkspace();
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0.1);
  const replayRafRef = useRef<number | null>(null);

  const [activeStage, setActiveStage] = useState(0);
  const [progressPct, setProgressPct] = useState(10);
  const [freeOrbitMode, setFreeOrbitMode] = useState(false);
  const [isReplaying, setIsReplaying] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleWebGLError = useCallback(() => {
    setWebglFailed(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (isReplaying || freeOrbitMode) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / maxScroll));
      progressRef.current = raw;

      const pct = Math.round(raw * 100);
      setProgressPct((prev) => (prev === pct ? prev : pct));

      const stage = raw < 0.25 ? 0 : raw < 0.55 ? 1 : raw < 0.80 ? 2 : 3;
      setActiveStage((prev) => (prev === stage ? prev : stage));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [freeOrbitMode, isReplaying]);

  useEffect(() => {
    return () => {
      if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    };
  }, []);

  const jumpToStage = useCallback((stage: MugStageInfo) => {
    if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    setIsReplaying(false);
    setFreeOrbitMode(false);
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: sectionTop + stage.targetProgress * maxScroll,
      behavior: 'smooth',
    });
  }, []);

  const toggleFreeOrbit = () => {
    if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    setIsReplaying(false);
    setFreeOrbitMode((prev) => {
      const next = !prev;
      if (next) {
        progressRef.current = 1;
        setActiveStage(3);
        setProgressPct(100);
      }
      return next;
    });
  };

  const handleReplayAnimation = () => {
    if (replayRafRef.current) cancelAnimationFrame(replayRafRef.current);
    setFreeOrbitMode(false);
    setIsReplaying(true);

    const startTime = performance.now();
    const duration = 6400; // 6.4s cinematic full pass

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      progressRef.current = t;
      setProgressPct(Math.round(t * 100));
      setActiveStage(t < 0.25 ? 0 : t < 0.55 ? 1 : t < 0.80 ? 2 : 3);
      if (t < 1) {
        replayRafRef.current = requestAnimationFrame(step);
      } else {
        setIsReplaying(false);
      }
    };
    replayRafRef.current = requestAnimationFrame(step);
  };

  const currentStage = MUG_STAGES[activeStage] ?? MUG_STAGES[0];

  return (
    <section
      id="ep-ly-su-3d"
      ref={sectionRef}
      className="relative h-[320vh] w-full border-b border-white/10 bg-[#0C1322]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* 3D WebGL Ceramic Mug Studio Stage */}
        <div className="absolute inset-0">
          {webglFailed ? (
            <Mug25DFallback activeStage={activeStage} preset={activeMugPreset} />
          ) : (
            <MugWebGLErrorBoundary
              fallback={<Mug25DFallback activeStage={activeStage} preset={activeMugPreset} />}
            >
              <Mug3DCanvas
                progressRef={progressRef}
                activePreset={activeMugPreset}
                freeOrbitMode={freeOrbitMode}
                onWebGLError={handleWebGLError}
              />
            </MugWebGLErrorBoundary>
          )}
        </div>

        {/* Crisp Corner Framing Marks over Dark Studio Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-20 bottom-6 hidden lg:block"
        >
          <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#F37021]/60" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#F37021]/60" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#F37021]/60" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#F37021]/60" />
        </div>

        {/* Top Overlay: Left Editorial Narrative + Right Live Artwork Switcher & 360° Controls */}
        <div className="pointer-events-none absolute inset-x-0 top-16 sm:top-20 z-10 px-4 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            {/* Left Studio Stage Narrative */}
            <div className="pointer-events-auto max-w-md rounded-xl bg-[#0F172A]/92 border border-white/14 p-4 sm:p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
                <span className="font-mono-tabular font-semibold text-[#F37021]">
                  STUDIO LY SỨ 3D · {currentStage.code}/04
                </span>
                <span aria-hidden="true">·</span>
                <span>Ép Nhiệt 360°</span>
              </div>

              <h2
                className="mt-2 font-display font-bold tracking-tight text-white leading-[1.15]"
                style={{
                  fontSize: 'clamp(1.4rem, 2.35vw, 2.05rem)',
                  textWrap: 'balance',
                }}
              >
                {currentStage.title}
              </h2>

              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-300">
                {currentStage.description}
              </p>

              {/* Interactive Free 360° & Replay Controls */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFreeOrbit}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    freeOrbitMode
                      ? 'bg-[#F37021] text-white'
                      : 'bg-white/10 hover:bg-white/18 text-white border border-white/15'
                  }`}
                >
                  <Orbit className="w-3.5 h-3.5" />
                  <span>{freeOrbitMode ? 'Đang Xem Tự Do 360°' : 'Xem Tự Do 360°'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplayAnimation}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/18 text-white border border-white/15 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className={`w-3.5 h-3.5 text-[#F37021] ${isReplaying ? 'animate-spin' : ''}`} />
                  <span>{isReplaying ? 'Đang chạy hiệu ứng...' : 'Chạy Lại Hiệu Ứng'}</span>
                </button>
              </div>
            </div>

            {/* Right Live Mug Artwork Switcher */}
            <div className="pointer-events-auto self-start w-full sm:w-auto max-w-sm rounded-xl bg-[#0F172A]/92 border border-white/14 p-3.5 text-white">
              <div className="flex items-center justify-between gap-3 text-[11px] font-medium text-slate-300 mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[#FF8C42] font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Đổi Mẫu In Trực Tiếp Trên Ly 3D</span>
                </span>
                <span className="font-mono-tabular">{progressPct}%</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {ARTWORK_SWITCHER.map((item) => {
                  const selected = activeMugPreset === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveMugPreset(item.id)}
                      className={`flex items-center gap-3 p-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#F37021]/20 border-[#F37021] text-white'
                          : 'bg-white/[0.04] border-white/10 text-slate-300 hover:border-white/30'
                      }`}
                    >
                      <div className="relative w-12 h-10 rounded overflow-hidden bg-white shrink-0">
                        <Image
                          src={item.thumb}
                          alt={item.label}
                          fill
                          referrerPolicy="no-referrer"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{item.label}</div>
                        <div className="text-[11px] text-slate-400 truncate">{item.sub}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible Bottom 4-Stage Scrubber Dock (solid rgba, zero backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 sm:bottom-5 z-20 flex flex-col items-center px-3 sm:px-6">
          <button
            type="button"
            onClick={() => setDockCollapsed((c) => !c)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#111827]/95 border border-white/15 text-[11px] font-medium text-slate-200 hover:border-[#F37021] transition-colors cursor-pointer whitespace-nowrap"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Mở thanh điều khiển Ép Ly 3D</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Thu gọn để xoay ly 360° toàn màn hình</span>
              </>
            )}
          </button>

          {!dockCollapsed && (
            <div className="pointer-events-auto w-full max-w-[840px] rounded-xl bg-[#0F172A]/95 border border-white/14 p-2.5 sm:p-3">
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden mb-2.5">
                <div
                  className="h-full bg-[#F37021] transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.03, progressPct / 100)})` }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MUG_STAGES.map((stage) => {
                  const isActive = activeStage === stage.index;
                  return (
                    <button
                      key={stage.code}
                      type="button"
                      onClick={() => jumpToStage(stage)}
                      className={`text-left px-3 py-2 rounded-lg transition-colors cursor-pointer border ${
                        isActive
                          ? 'bg-[#F37021] text-white border-transparent'
                          : 'bg-transparent text-slate-300 border-transparent hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-mono-tabular font-semibold ${
                            isActive ? 'text-white' : 'text-[#F37021]'
                          }`}
                        >
                          {stage.code}
                        </span>
                        <span className="text-xs font-semibold truncate">{stage.shortLabel}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="font-mono-tabular">{currentStage.telemetry}</span>
                <span className="hidden sm:inline">Kéo trực tiếp lên cặp ly ở Bước 04 để xoay 360°</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
