'use client';

import React, { useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  FlipHorizontal2,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { QuoteConfig, STUDIO_ASSETS } from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';

type CanvasEditionId = 'saigon-open' | 'arch-flap';
type BagFace = 'front' | 'back';

interface CanvasEditionSpec {
  id: CanvasEditionId;
  code: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  image: string;
  frontDesc: string;
  backDesc: string;
  construction: string;
  printTechnique: string;
  quotePreset: QuoteConfig;
}

const CANVAS_EDITIONS: CanvasEditionSpec[] = [
  {
    id: 'saigon-open',
    code: '01',
    shortTitle: 'Full-Color Đô Thị Sài Gòn',
    title: 'Túi Tote Quai Xách Bản Lớn — SystemGear Saigon Skyline',
    subtitle: 'Phiên bản 01 · In 2 mặt chuyển nhiệt toàn sắc trên Canvas 340gsm',
    image: STUDIO_ASSETS.canvasToteSaigon,
    frontDesc: 'Mặt trước in Logo doanh nghiệp "SystemGear — Always the next news" chuẩn sắc Navy đậm trên nền vải bố trắng tinh.',
    backDesc: 'Mặt sau phủ họa tiết hoàng hôn sông Sài Gòn & tòa nhà Bitexco rực rỡ full-color, mực thăng hoa thấm sâu từng sợi vải.',
    construction: 'Đáy hộp rộng 12cm đứng form · Quai dệt xương cá chịu lực 10kg',
    printTechnique: 'Epson UltraChrome DS · Ép nhiệt 200°C · 55 giây',
    quotePreset: {
      divisionId: 'sublimation',
      productId: 'canvas-tote',
      materialId: 'canvas-340',
      dimensionId: 'a3',
      finishingIds: ['heat-2sides'],
      quantity: 100,
      speed: 'standard',
    },
  },
  {
    id: 'arch-flap',
    code: '02',
    shortTitle: 'Nắp Gập Line-Art Kiến Trúc',
    title: 'Túi Tote Nắp Gập Cúc Bấm — Kiến Trúc Nhật – Việt GPS',
    subtitle: 'Phiên bản 02 · Nắp gập bảo vệ đồ dùng & nét vẽ kiến trúc mảnh sắc nét',
    image: STUDIO_ASSETS.canvasToteFlap,
    frontDesc: 'Mặt trước thiết kế nắp gập đóng mở bằng cúc bấm đồng màu kết hợp Logo "SystemGear" nổi bật, tinh tế cho quà tặng sự kiện.',
    backDesc: 'Mặt sau in Line-Art kiến trúc Tokyo – TP.HCM (Phú Sĩ, hoa anh đào, Bitexco, hoa sen, nón lá) kèm tọa độ GPS 35°39\'N & 10°47\'N.',
    construction: 'Nắp gập cúc bấm tiện lợi · Đường may kép giấu chỉ cao cấp',
    printTechnique: 'Độ phân giải 2400 DPI giữ trọn nét vẽ mảnh 0.25mm',
    quotePreset: {
      divisionId: 'sublimation',
      productId: 'canvas-tote',
      materialId: 'canvas-340',
      dimensionId: 'a3',
      finishingIds: ['heat-2sides', 'gift-box-pack'],
      quantity: 100,
      speed: 'standard',
    },
  },
];

const LOUPE_SIZE = 152;
const LOUPE_ZOOM = 2.6;

export function CanvasBagShowcase() {
  const { applyPresetToQuote, orderPresetDirectly } = useStudioWorkspace();
  const prefersReducedMotion = useReducedMotion();

  const [editionId, setEditionId] = useState<CanvasEditionId>('saigon-open');
  const [face, setFace] = useState<BagFace>('front');
  const [loupeEnabled, setLoupeEnabled] = useState(true);
  const [loupeState, setLoupeState] = useState<{
    visible: boolean;
    x: number;
    y: number;
    w: number;
    h: number;
  }>({ visible: false, x: 0, y: 0, w: 420, h: 420 });

  const stageCardRef = useRef<HTMLDivElement>(null);

  const activeEdition =
    CANVAS_EDITIONS.find((ed) => ed.id === editionId) ?? CANVAS_EDITIONS[0];

  const toggleFace = () => {
    setFace((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!loupeEnabled || !stageCardRef.current) return;
    const rect = stageCardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLoupeState({
      visible: true,
      x,
      y,
      w: rect.width,
      h: rect.height,
    });
  };

  const handleMouseLeave = () => {
    setLoupeState((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  };

  // Compute exact 1:1 magnified coordinate for the cropped half (left 50% = front, right 50% = back)
  const loupeRadius = LOUPE_SIZE / 2;
  const fullImgW = loupeState.w * 2;
  const sourceX = face === 'front' ? loupeState.x : loupeState.w + loupeState.x;
  const bgPosX = loupeRadius - sourceX * LOUPE_ZOOM;
  const bgPosY = loupeRadius - loupeState.y * LOUPE_ZOOM;

  return (
    <section
      id="tui-canvas-340gsm"
      className="relative py-20 sm:py-24 border-b border-[#263344]/12 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Edition Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#263344]/12 dark:border-white/10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-[#F37021]">
                TÚI VẢI CANVAS 340GSM DOANH NGHIỆP
              </span>
              <span aria-hidden="true">·</span>
              <span>Lật 3D 2 Mặt · Kính Lúp Soi Sợi Vải</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263344] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Túi Canvas 340gsm In 2 Mặt — Phiên Bản Quà Tặng SystemGear
            </h2>
          </div>

          {/* 2-Edition Style Switcher */}
          <div
            role="radiogroup"
            aria-label="Chọn mẫu túi vải canvas"
            className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/12 shrink-0"
          >
            {CANVAS_EDITIONS.map((ed) => {
              const isSelected = ed.id === editionId;
              return (
                <button
                  key={ed.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setEditionId(ed.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#263344] dark:bg-[#F37021] text-white shadow-xs'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#263344] dark:hover:text-white'
                  }`}
                >
                  <span className="font-mono-tabular mr-1.5 opacity-80">{ed.code}.</span>
                  <span>{ed.shortTitle}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main 12-Col Interactive 3D Flipper + Spec & Action Inspector */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* LEFT 7 COLS: Interactive 180° 3D Flip Stage + Optical Macro Fabric Loupe */}
          <div className="lg:col-span-7 space-y-4">
            {/* Stage Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFace}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FlipHorizontal2 className="w-4 h-4" />
                  <span>Lật Mặt Trước (Logo) ⇄ Mặt Sau (Họa Tiết)</span>
                </button>
                <span className="hidden sm:inline-block font-mono-tabular text-xs font-semibold text-[#263344] dark:text-slate-200">
                  Đang xem: {face === 'front' ? 'Mặt Trước (Logo)' : 'Mặt Sau (Họa Tiết)'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setLoupeEnabled((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  loupeEnabled
                    ? 'border-[#F37021] bg-[#F37021]/10 text-[#F37021]'
                    : 'border-[#263344]/15 dark:border-white/15 text-[#475569] dark:text-slate-300'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>Kính lúp 340gsm: {loupeEnabled ? 'Bật' : 'Tắt'}</span>
              </button>
            </div>

            {/* 3D Flipping Bag Frame with Hover Macro Fabric Loupe */}
            <div
              ref={stageCardRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={toggleFace}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleFace();
                }
              }}
              aria-label="Nhấp để lật mặt trước và mặt sau túi vải Canvas 340gsm"
              className="relative aspect-[11/10] sm:aspect-[6/5] w-full rounded-2xl cursor-pointer select-none"
              style={{ perspective: '1500px' }}
            >
              <motion.div
                animate={{ rotateY: face === 'back' ? 180 : 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: 'spring', stiffness: 165, damping: 22, mass: 0.9 }
                }
                style={{ transformStyle: 'preserve-3d' }}
                className="relative h-full w-full"
              >
                {/* FRONT FACE (Left 50% of composite photo — Corporate Logo) */}
                <div
                  style={{ backfaceVisibility: 'hidden' }}
                  className="absolute inset-0 rounded-2xl overflow-hidden bg-white dark:bg-[#182234] border border-[#263344]/15 dark:border-white/14 shadow-xl"
                >
                  <div className="relative h-full w-[200%] left-0">
                    <Image
                      src={activeEdition.image}
                      alt={`${activeEdition.title} — Mặt trước Logo SystemGear`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111827]/80 via-[#111827]/25 to-transparent px-5 py-4 flex items-end justify-between text-white">
                    <div>
                      <div className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#FF8C42] uppercase">
                        MẶT TRƯỚC · CORPORATE BRANDING
                      </div>
                      <div className="text-sm font-bold">Logo SystemGear Chuẩn Navy</div>
                    </div>
                    <span className="font-mono-tabular text-[11px] bg-white/15 px-2.5 py-1 rounded-md">
                      Nhấp để lật 180°
                    </span>
                  </div>
                </div>

                {/* BACK FACE (Right 50% of composite photo — Full Artwork) */}
                <div
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                  className="absolute inset-0 rounded-2xl overflow-hidden bg-white dark:bg-[#182234] border border-[#F37021]/60 shadow-xl"
                >
                  <div className="relative h-full w-[200%] -left-full">
                    <Image
                      src={activeEdition.image}
                      alt={`${activeEdition.title} — Mặt sau họa tiết in chuyển nhiệt`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111827]/85 via-[#111827]/30 to-transparent px-5 py-4 flex items-end justify-between text-white">
                    <div>
                      <div className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#FF8C42] uppercase">
                        MẶT SAU · SUBLIMATION ARTWORK
                      </div>
                      <div className="text-sm font-bold">
                        {editionId === 'saigon-open'
                          ? 'Toàn Cảnh Sông Sài Gòn & Bitexco Full-Color'
                          : 'Kiến Trúc Line-Art Nhật – Việt & Tọa Độ GPS'}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] bg-[#F37021] px-2.5 py-1 rounded-md">
                      Lật lại mặt trước
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Interactive Optical Macro Fabric Loupe (2.6× Woven 340gsm Canvas Inspector) */}
              {loupeEnabled && loupeState.visible && !prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30 rounded-full border-2 border-[#F37021] shadow-[0_14px_34px_rgba(17,24,39,0.55)] overflow-hidden"
                  style={{
                    width: LOUPE_SIZE,
                    height: LOUPE_SIZE,
                    left: loupeState.x - loupeRadius,
                    top: loupeState.y - loupeRadius,
                    backgroundImage: `url(${activeEdition.image})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: `${fullImgW * LOUPE_ZOOM}px ${loupeState.h * LOUPE_ZOOM}px`,
                    backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                  }}
                >
                  {/* Simulated authentic 340gsm woven polyester twill cross-hatch micro-grain */}
                  <div
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(45deg, rgba(38,51,68,0.11) 0px, rgba(38,51,68,0.11) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 4px)',
                    }}
                  />
                  {/* Optical lens rim reflection + precision crosshair */}
                  <div className="absolute inset-0 rounded-full ring-4 ring-inset ring-white/25" />
                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 border border-[#F37021]/75 rounded-full" />
                  <div className="absolute inset-x-0 bottom-2 text-center">
                    <span className="inline-block px-2 py-0.5 rounded bg-[#111827]/85 text-[9px] font-mono-tabular font-bold text-[#FF8C42]">
                      2.6× · 340GSM WEAVE
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Dual Side Mini-Thumbnails for Instant Face Selection */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFace('front')}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  face === 'front'
                    ? 'border-[#F37021] bg-[#F37021]/[0.06] dark:bg-[#F37021]/12'
                    : 'border-[#263344]/12 dark:border-white/10 bg-white dark:bg-[#1A2332] hover:border-[#263344]/30'
                }`}
              >
                <div className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border border-[#263344]/10">
                  <div className="relative h-full w-[200%] left-0">
                    <Image
                      src={activeEdition.image}
                      alt="Mặt trước"
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#263344] dark:text-white">
                    Mặt Trước (Logo)
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                    Nhận diện thương hiệu sắc nét
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setFace('back')}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                  face === 'back'
                    ? 'border-[#F37021] bg-[#F37021]/[0.06] dark:bg-[#F37021]/12'
                    : 'border-[#263344]/12 dark:border-white/10 bg-white dark:bg-[#1A2332] hover:border-[#263344]/30'
                }`}
              >
                <div className="relative h-14 w-14 rounded-lg overflow-hidden shrink-0 border border-[#263344]/10">
                  <div className="relative h-full w-[200%] -left-full">
                    <Image
                      src={activeEdition.image}
                      alt="Mặt sau"
                      fill
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#263344] dark:text-white">
                    Mặt Sau (Họa Tiết)
                  </div>
                  <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                    {editionId === 'saigon-open' ? 'Sài Gòn Full-Color' : 'Line-Art Kiến Trúc'}
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* RIGHT 5 COLS: Detailed Craft Specs & Instant Order/Quote Integration */}
          <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/12 p-6 sm:p-7 shadow-sm space-y-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#F37021]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{activeEdition.subtitle}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#263344] dark:text-white leading-snug">
                {activeEdition.title}
              </h3>
              <p className="mt-3 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                {face === 'front' ? activeEdition.frontDesc : activeEdition.backDesc}
              </p>
            </div>

            {/* Technical Spec Highlights */}
            <div className="space-y-3 pt-5 border-t border-[#263344]/10 dark:border-white/10">
              {[
                {
                  icon: ShieldCheck,
                  label: '100% Poly Trắng Tinh 340gsm',
                  value: 'Dệt dày đứng phom, bắt mực chuyển nhiệt rực rỡ không bị ngả vàng.',
                },
                {
                  icon: CheckCircle2,
                  label: 'Ép Nhiệt 200°C · 55s',
                  value: activeEdition.printTechnique,
                },
                {
                  icon: MapPin,
                  label: 'Không Bong Tróc · Giặt Máy Thoải Mái',
                  value: activeEdition.construction,
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div
                    key={row.label}
                    className="rounded-xl bg-[#F8FAFC] dark:bg-[#111827]/70 border border-[#263344]/10 dark:border-white/8 p-3.5 flex items-start gap-3"
                  >
                    <Icon className="w-4 h-4 text-[#F37021] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-bold text-[#263344] dark:text-white">
                        {row.label}
                      </div>
                      <div className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                        {row.value}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Instant Quote & Direct Order CTAs */}
            <div className="pt-4 border-t border-[#263344]/10 dark:border-white/10 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  orderPresetDirectly(activeEdition.quotePreset, activeEdition.shortTitle)
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#F37021] hover:bg-[#FF8C42] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Đặt In Mẫu Túi Này</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  applyPresetToQuote(activeEdition.quotePreset, activeEdition.title)
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#263344]/15 dark:border-white/15 text-[#263344] dark:text-white hover:border-[#F37021] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Tùy chỉnh số lượng trong Bảng Báo Giá</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
