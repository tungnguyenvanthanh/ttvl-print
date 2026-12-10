'use client';

import React, { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUpRight,
  Columns2,
  Droplets,
  Flame,
  Maximize2,
  MoveHorizontal,
  Pause,
  Play,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { QuoteConfig, STUDIO_ASSETS } from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';

type CinemaMode = 'dual' | 'comparator';

interface ChapterItem {
  id: string;
  code: string;
  label: string;
  timeSec: number;
  caption: string;
}

const PROCESS_CHAPTERS: ChapterItem[] = [
  {
    id: 'press',
    code: '01',
    label: 'Ép Nhiệt 200°C',
    timeSec: 17.5,
    caption: 'Cố định bản in Epson DS bằng băng keo nhiệt, ép phẳng đồng đều trên nhôm tráng polymer 1mm.',
  },
  {
    id: 'peel',
    code: '02',
    label: 'Bóc Giấy Thăng Hoa',
    timeSec: 39.0,
    caption: 'Mực thăng hoa khí hóa khóa sâu dưới lớp men quang học — bóc giấy lộ độ tương phản tức thì.',
  },
  {
    id: 'gloss',
    code: '03',
    label: 'Thành Phẩm Bóng Gương',
    timeSec: 4.0,
    caption: 'Bề mặt bóng gương sâu màu, chống trầy xước, kháng nước 100% — lau rửa dễ dàng.',
  },
];

const METAL_QUOTE_PRESET: QuoteConfig = {
  divisionId: 'sublimation',
  productId: 'aluminum-print',
  materialId: 'aluminum-1mm',
  dimensionId: 'a2',
  finishingIds: ['gift-box-pack'],
  quantity: 10,
  speed: 'standard',
};

function formatTimecode(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function MetalPrintVideoStudio() {
  const { applyPresetToQuote } = useStudioWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const comparatorRef = useRef<HTMLDivElement>(null);
  const processVideoRef = useRef<HTMLVideoElement>(null);
  const glossVideoRef = useRef<HTMLVideoElement>(null);
  const compLeftVideoRef = useRef<HTMLVideoElement>(null);
  const compRightVideoRef = useRef<HTMLVideoElement>(null);

  const [mode, setMode] = useState<CinemaMode>('dual');
  const [activeChapterId, setActiveChapterId] = useState<string>('press');
  const [processPlaying, setProcessPlaying] = useState(true);
  const [glossPlaying, setGlossPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [processTime, setProcessTime] = useState(0);
  const [processDuration, setProcessDuration] = useState(86);
  const [splitPct, setSplitPct] = useState(50);
  const draggingSplitRef = useRef(false);

  // Scroll-linked subtle parallax for technical callout badges
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const badgeParallaxY = useTransform(scrollYProgress, [0, 1], [18, -18]);

  // Cursor-driven 3D Aluminum Frame tilt & anisotropic metallic specular reflection shader
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const cursorX = useMotionValue(50);
  const cursorY = useMotionValue(40);
  const sheenOpacity = useMotionValue(0.35);

  const rotateX = useSpring(rawRx, { stiffness: 180, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 180, damping: 24 });
  const smoothCx = useSpring(cursorX, { stiffness: 220, damping: 28 });
  const smoothCy = useSpring(cursorY, { stiffness: 220, damping: 28 });
  const smoothSheen = useSpring(sheenOpacity, { stiffness: 180, damping: 24 });

  const metallicGlint = useMotionTemplate`radial-gradient(460px circle at ${smoothCx}% ${smoothCy}%, rgba(255,255,255,0.28), rgba(243,112,33,0.12) 32%, transparent 68%)`;
  const anisotropicStreak = useMotionTemplate`linear-gradient(122deg, transparent calc(${smoothCx}% - 22%), rgba(255,255,255,0.22) calc(${smoothCx}% - 4%), rgba(255,255,255,0.42) ${smoothCx}%, rgba(243,112,33,0.16) calc(${smoothCx}% + 5%), transparent calc(${smoothCx}% + 24%))`;

  // Keep video playback synced cleanly when switching modes
  useEffect(() => {
    const videos =
      mode === 'dual'
        ? [processVideoRef.current, glossVideoRef.current]
        : [compLeftVideoRef.current, compRightVideoRef.current];

    videos.forEach((vid) => {
      if (!vid) return;
      vid.muted = isMuted;
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore browser autoplay block if unmuted
        });
      }
    });
  }, [mode, isMuted]);

  const handleStageMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    cursorX.set(px * 100);
    cursorY.set(py * 100);
    rawRy.set((px - 0.5) * 6.5);
    rawRx.set((0.5 - py) * 5.0);
    sheenOpacity.set(0.95);
  };

  const handleStageMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    sheenOpacity.set(0.32);
  };

  const jumpToChapter = (chapter: ChapterItem) => {
    setActiveChapterId(chapter.id);
    const targetVideo = mode === 'dual' ? processVideoRef.current : compLeftVideoRef.current;
    if (targetVideo) {
      targetVideo.currentTime = chapter.timeSec;
      const p = targetVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
      setProcessPlaying(true);
    }
  };

  const toggleProcessPlay = () => {
    const vid = processVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setProcessPlaying(true);
    } else {
      vid.pause();
      setProcessPlaying(false);
    }
  };

  const toggleGlossPlay = () => {
    const vid = glossVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setGlossPlaying(true);
    } else {
      vid.pause();
      setGlossPlaying(false);
    }
  };

  const updateSplitFromClientX = (clientX: number) => {
    if (!comparatorRef.current) return;
    const rect = comparatorRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, pct)));
  };

  const handleComparatorPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingSplitRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSplitFromClientX(e.clientX);
  };

  const handleComparatorPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingSplitRef.current) return;
    updateSplitFromClientX(e.clientX);
  };

  const handleComparatorPointerUp = () => {
    draggingSplitRef.current = false;
  };

  const activeChapter =
    PROCESS_CHAPTERS.find((c) => c.id === activeChapterId) ?? PROCESS_CHAPTERS[0];

  return (
    <section
      ref={sectionRef}
      id="tranh-nhom-hd"
      className="relative overflow-hidden bg-[#0B1220] text-white py-20 sm:py-24 border-b border-white/10"
    >
      {/* Subtle architectural darkroom hairline grid + warm thermal aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 22%, rgba(243,112,33,0.16), transparent 48%), radial-gradient(circle at 82% 76%, rgba(0,174,239,0.12), transparent 45%), linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 40px 40px, 40px 40px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header & Cinema Mode Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/12">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
              <span className="font-mono-tabular font-semibold text-[#F37021]">
                XƯỞNG TRANH NHÔM THĂNG HOA HD
              </span>
              <span aria-hidden="true">·</span>
              <span>Video Thực Tế Tại Xưởng · Ánh Kim Bóng Gương 1mm</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white"
              style={{ textWrap: 'balance' }}
            >
              Tranh Nhôm Kim Loại HD — Quy Trình Ép 200°C & Hiệu Ứng Bóng Gương
            </h2>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Di chuột trên khung nhôm để quan sát hiệu ứng phản xạ ánh kim thực tế, chọn phân đoạn
              quy trình ép &amp; bóc giấy hoặc kéo thanh so sánh trực tiếp giữa công đoạn ép nhiệt và
              thành phẩm bóng gương tại xưởng.
            </p>
          </div>

          {/* Mode Toggle + Sound Control */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div
              role="radiogroup"
              aria-label="Chế độ xem rạp tranh nhôm"
              className="inline-flex items-center p-1 rounded-lg bg-[#152033] border border-white/12"
            >
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'dual'}
                onClick={() => setMode('dual')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'dual'
                    ? 'bg-[#F37021] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>Rạp Đôi 3D</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'comparator'}
                onClick={() => setMode('comparator')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'comparator'
                    ? 'bg-[#F37021] text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
                <span>So Sánh Kéo Gạt</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? 'Bật âm thanh video' : 'Tắt âm thanh video'}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#152033] border border-white/12 text-xs font-medium text-slate-200 hover:border-[#F37021] transition-colors cursor-pointer whitespace-nowrap"
            >
              {isMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#F37021]" />
              )}
              <span>{isMuted ? 'Tắt tiếng' : 'Có tiếng'}</span>
            </button>
          </div>
        </div>

        {/* Floating Spec Strip with subtle scroll parallax */}
        <motion.div
          style={prefersReducedMotion ? undefined : { y: badgeParallaxY }}
          className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5"
        >
          {[
            {
              icon: Flame,
              title: 'Nhôm Nguyên Khối 1mm',
              detail: 'Phủ polymer quang học chịu nhiệt 200°C · Không cong vênh',
            },
            {
              icon: Droplets,
              title: 'Kháng Nước & Tia UV 100%',
              detail: 'Lau sạch vết bẩn trực tiếp bằng khăn ẩm · Bền màu > 15 năm',
            },
            {
              icon: Maximize2,
              title: 'Khổ A4 · A3 · A2 · A1',
              detail: 'Bo góc CNC an toàn · Kèm khung nổi treo tường sang trọng',
            },
          ].map((spec) => {
            const Icon = spec.icon;
            return (
              <div
                key={spec.title}
                className="rounded-xl bg-[#131D2F]/90 border border-white/10 px-4 py-3.5 flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-[#F37021]/15 border border-[#F37021]/35 text-[#FF8C42] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white tracking-wide">{spec.title}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400 leading-relaxed">
                    {spec.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>

        {/* 3D Metallic Aluminum Cinema Stage */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={handleStageMouseLeave}
          className="mt-8"
          style={{ perspective: '1400px' }}
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                  }
            }
            className="relative rounded-2xl p-[3px] bg-gradient-to-br from-slate-200 via-slate-500 to-slate-800 shadow-[0_32px_70px_rgba(0,0,0,0.65)]"
          >
            {/* Inner Beveled Anodized Aluminum Deck */}
            <div className="relative rounded-[14px] overflow-hidden bg-[#0E1626] p-4 sm:p-6">
              {/* Real-time Cursor-Driven Anisotropic Metallic Reflection Shader */}
              {!prefersReducedMotion && (
                <>
                  <motion.div
                    aria-hidden="true"
                    style={{
                      background: metallicGlint,
                      opacity: smoothSheen,
                    }}
                    className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
                  />
                  <motion.div
                    aria-hidden="true"
                    style={{
                      background: anisotropicStreak,
                      opacity: smoothSheen,
                    }}
                    className="pointer-events-none absolute inset-0 z-30 mix-blend-overlay"
                  />
                </>
              )}

              {mode === 'dual' ? (
                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  {/* LEFT DECK (7 Cols): Video 1 + Compact Chapter Strip + Finished Multi-Panel Aluminum Gallery Wall */}
                  <div className="lg:col-span-7 flex flex-col gap-3.5">
                    <div className="relative aspect-[16/10] w-full rounded-xl p-[2px] bg-gradient-to-tr from-slate-600 via-slate-200 to-slate-500 shadow-2xl overflow-hidden shrink-0">
                      <div className="relative h-full w-full rounded-[10px] overflow-hidden bg-[#070B14]">
                        <video
                          ref={processVideoRef}
                          src={STUDIO_ASSETS.metalVideoProcess}
                          autoPlay
                          muted={isMuted}
                          loop
                          playsInline
                          preload="metadata"
                          onLoadedMetadata={(e) =>
                            setProcessDuration(e.currentTarget.duration || 86)
                          }
                          onTimeUpdate={(e) => setProcessTime(e.currentTarget.currentTime)}
                          className="h-full w-full object-cover"
                        />

                        {/* Top Technical Overlay */}
                        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 via-black/30 to-transparent px-4 py-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
                            <span className="px-2 py-0.5 rounded bg-[#F37021] text-white font-bold">
                              VIDEO 01
                            </span>
                            <span className="text-white font-semibold">
                              Quy Trình Ép 200°C &amp; Bóc Giấy Thăng Hoa
                            </span>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-slate-200">
                            {formatTimecode(processTime)} / {formatTimecode(processDuration)}
                          </span>
                        </div>

                        {/* Bottom Industrial Transport Bar */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-4 pb-3 pt-8">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={toggleProcessPlay}
                              aria-label={processPlaying ? 'Tạm dừng video quy trình' : 'Phát video quy trình'}
                              className="w-8 h-8 rounded-lg bg-white/15 hover:bg-[#F37021] text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            >
                              {processPlaying ? (
                                <Pause className="w-3.5 h-3.5" />
                              ) : (
                                <Play className="w-3.5 h-3.5 ml-0.5" />
                              )}
                            </button>

                            <input
                              type="range"
                              min={0}
                              max={Math.max(1, processDuration)}
                              step={0.5}
                              value={Math.min(processDuration, processTime)}
                              onChange={(e) => {
                                const t = Number(e.target.value);
                                setProcessTime(t);
                                if (processVideoRef.current) {
                                  processVideoRef.current.currentTime = t;
                                }
                              }}
                              aria-label="Tua nhanh video quy trình ép tranh nhôm"
                              className="flex-1 accent-[#F37021] cursor-pointer h-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Industrial Chapter Selector + Caption tucked tightly under Video 1 */}
                    <div className="space-y-2.5 shrink-0">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {PROCESS_CHAPTERS.map((chap) => {
                          const isActive = activeChapterId === chap.id;
                          return (
                            <button
                              key={chap.id}
                              type="button"
                              onClick={() => jumpToChapter(chap)}
                              className={`text-left rounded-xl px-3.5 py-2.5 border transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-[#F37021]/18 border-[#F37021] text-white shadow-[0_0_24px_rgba(243,112,33,0.22)]'
                                  : 'bg-[#141F32] border-white/10 text-slate-300 hover:border-white/25 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
                                <span className="font-bold text-[#FF8C42]">{chap.code}</span>
                                <span className="opacity-75">{formatTimecode(chap.timeSec)}</span>
                              </div>
                              <div className="mt-0.5 text-xs font-bold">{chap.label}</div>
                            </button>
                          );
                        })}
                      </div>

                      <p className="text-xs text-slate-300 leading-relaxed px-1">
                        <span className="font-mono-tabular text-[#FF8C42] font-semibold mr-2">
                          [{activeChapter.code}]
                        </span>
                        {activeChapter.caption}
                      </p>
                    </div>

                    {/* Multi-Panel Finished HD Aluminum Prints Arranged on Studio Wall */}
                    <div className="group relative flex-1 min-h-[250px] sm:min-h-[290px] rounded-xl p-[2px] bg-gradient-to-br from-slate-300/60 via-slate-600/60 to-[#F37021]/50 shadow-xl overflow-hidden">
                      <div className="relative h-full w-full rounded-[10px] overflow-hidden bg-[#131D2F]">
                        <Image
                          src={STUDIO_ASSETS.metalGalleryWall}
                          alt="Bộ tranh nhôm HD bóng gương treo tường không viền nhiều kích thước"
                          fill
                          sizes="(max-width: 1024px) 100vw, 58vw"
                          referrerPolicy="no-referrer"
                          className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1220]/90 via-[#0B1220]/40 to-transparent px-4 py-3.5 flex flex-wrap items-end justify-between gap-2">
                          <div>
                            <div className="text-[10px] font-mono-tabular font-bold uppercase tracking-wider text-[#FF8C42]">
                              THÀNH PHẨM TREO TƯỜNG · BỘ 6 TRANH NHÔM HD
                            </div>
                            <div className="mt-0.5 text-xs sm:text-sm font-semibold text-white">
                              Bố trí đa kích thước A4–A1 · Khung nổi giấu viền phản quang ánh kim
                            </div>
                          </div>
                          <span className="font-mono-tabular text-[11px] px-2.5 py-1 rounded-md bg-white/15 border border-white/15 text-slate-100 whitespace-nowrap">
                            ChromaLuxe 1.0mm
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT DECK (5 Cols): Video 2 — Real Workshop Glossy Metallic Sheen Showcase */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-4">
                    <div className="relative flex-1 min-h-[360px] rounded-xl p-[2px] bg-gradient-to-br from-white/80 via-slate-400 to-[#F37021]/80 shadow-2xl overflow-hidden">
                      <div className="relative h-full w-full rounded-[10px] overflow-hidden bg-[#070B14]">
                        <video
                          ref={glossVideoRef}
                          src={STUDIO_ASSETS.metalVideoGloss}
                          autoPlay
                          muted={isMuted}
                          loop
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />

                        <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 via-black/30 to-transparent px-4 py-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-[11px] font-mono-tabular">
                            <span className="px-2 py-0.5 rounded bg-white/15 border border-white/25 text-white font-bold">
                              VIDEO 02
                            </span>
                            <span className="text-white font-semibold">
                              Bóng Gương Thực Tế Tại Xưởng
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={toggleGlossPlay}
                            aria-label={glossPlaying ? 'Tạm dừng video thành phẩm' : 'Phát video thành phẩm'}
                            className="w-7 h-7 rounded-md bg-black/45 hover:bg-[#F37021] text-white flex items-center justify-center transition-colors cursor-pointer"
                          >
                            {glossPlaying ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 ml-0.5" />
                            )}
                          </button>
                        </div>

                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4">
                          <div className="flex items-center gap-1.5 text-[11px] font-mono-tabular text-[#FF8C42]">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>QUAY TRỰC TIẾP TẠI BÀN ÉP TNL</span>
                          </div>
                          <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                            Quan sát dải ánh sáng đèn xưởng lướt mượt trên lớp men nhôm bóng gương —
                            tái tạo chuẩn xác màu da chân dung và độ sâu tương phản.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Direct Quote Sync CTA */}
                    <div className="rounded-xl bg-[#141F32] border border-white/12 p-4 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] font-mono-tabular text-[#FF8C42]">
                          CHROMA ALUMINUM 1.0MM · IN MỌI KHỔ
                        </div>
                        <div className="mt-0.5 text-sm font-bold text-white">
                          Tranh Nhôm Kim Loại HD
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          applyPresetToQuote(METAL_QUOTE_PRESET, 'Tranh Nhôm Kim Loại HD 1mm')
                        }
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Báo Giá In Tranh Nhôm Ngay</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* INTERACTIVE SPLIT-SCREEN PEEL & METALLIC SHEEN COMPARATOR */
                <div className="relative z-10 space-y-4">
                  <div
                    ref={comparatorRef}
                    onPointerDown={handleComparatorPointerDown}
                    onPointerMove={handleComparatorPointerMove}
                    onPointerUp={handleComparatorPointerUp}
                    onPointerCancel={handleComparatorPointerUp}
                    className="relative h-[440px] sm:h-[520px] w-full rounded-xl overflow-hidden bg-[#070B14] border border-white/15 select-none cursor-ew-resize"
                  >
                    {/* Right/Base Layer: Video 2 (Finished Glossy Metallic Sheen) */}
                    <video
                      ref={compRightVideoRef}
                      src={STUDIO_ASSETS.metalVideoGloss}
                      autoPlay
                      muted={isMuted}
                      loop
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 h-full w-full object-cover"
                    />

                    {/* Left Clipped Layer: Video 1 (Pressing & Sublimation Paper Peel) */}
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    >
                      <video
                        ref={compLeftVideoRef}
                        src={STUDIO_ASSETS.metalVideoProcess}
                        autoPlay
                        muted={isMuted}
                        loop
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Split Edge Labels */}
                    <div className="pointer-events-none absolute left-4 top-4 rounded-lg bg-black/75 border border-white/15 px-3 py-1.5 text-xs font-mono-tabular text-white">
                      <span className="text-[#FF8C42] font-bold">TRÁI · </span>
                      <span>Quy Trình Ép 200°C &amp; Bóc Giấy</span>
                    </div>
                    <div className="pointer-events-none absolute right-4 top-4 rounded-lg bg-black/75 border border-white/15 px-3 py-1.5 text-xs font-mono-tabular text-white">
                      <span className="text-sky-300 font-bold">PHẢI · </span>
                      <span>Thành Phẩm Bóng Gương Tại Xưởng</span>
                    </div>

                    {/* Brushed Aluminum Draggable Divider Line & Handle */}
                    <div
                      className="pointer-events-none absolute inset-y-0 z-20 w-[3px] bg-gradient-to-b from-white via-[#F37021] to-white shadow-[0_0_20px_rgba(243,112,33,0.9)]"
                      style={{ left: `${splitPct}%`, transform: 'translateX(-50%)' }}
                    >
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#111827] border-2 border-[#F37021] text-white shadow-xl flex items-center justify-center">
                        <MoveHorizontal className="w-5 h-5 text-[#FF8C42]" />
                      </div>
                    </div>
                  </div>

                  {/* Comparator Bottom Toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {PROCESS_CHAPTERS.map((chap) => (
                        <button
                          key={chap.id}
                          type="button"
                          onClick={() => jumpToChapter(chap)}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            activeChapterId === chap.id
                              ? 'bg-[#F37021] border-[#F37021] text-white'
                              : 'bg-[#141F32] border-white/12 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          {chap.code} · {chap.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        applyPresetToQuote(METAL_QUOTE_PRESET, 'Tranh Nhôm Kim Loại HD 1mm')
                      }
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Báo Giá In Tranh Nhôm Ngay</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
