'use client';

import React, { useRef, type PointerEvent } from 'react';
import Image from 'next/image';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { Rotate3d, Sparkles } from 'lucide-react';
import { QuoteConfig, STUDIO_ASSETS } from '@/lib/studio-data';

interface QuoteProductVisualizerProps {
  config: QuoteConfig;
  productName: string;
  unitLabel: string;
  onInspectMug3D?: () => void;
}

export function QuoteProductVisualizer({
  config,
  productName,
  unitLabel,
  onInspectMug3D,
}: QuoteProductVisualizerProps) {
  const prefersReducedMotion = useReducedMotion();
  const dragActiveRef = useRef(false);
  const startPointerRef = useRef({ x: 0, y: 0, rx: 0, ry: 0 });

  const rawRotateX = useMotionValue(8);
  const rawRotateY = useMotionValue(-14);
  const rotateX = useSpring(rawRotateX, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 180, damping: 22 });

  const hasFoil = config.finishingIds.includes('foil-stamping');
  const hasUvSpot = config.finishingIds.includes('uv-spot');
  const hasGiftBox = config.finishingIds.includes('gift-box-pack');
  const hasTwoSides = config.finishingIds.includes('heat-2sides');
  const isExpress = config.speed === 'express';

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    dragActiveRef.current = true;
    startPointerRef.current = {
      x: e.clientX,
      y: e.clientY,
      rx: rawRotateX.get(),
      ry: rawRotateY.get(),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragActiveRef.current || prefersReducedMotion) return;
    const dx = e.clientX - startPointerRef.current.x;
    const dy = e.clientY - startPointerRef.current.y;
    rawRotateY.set(Math.max(-42, Math.min(42, startPointerRef.current.ry + dx * 0.45)));
    rawRotateX.set(Math.max(-24, Math.min(28, startPointerRef.current.rx - dy * 0.35)));
  };

  const handlePointerUp = () => {
    if (!dragActiveRef.current) return;
    dragActiveRef.current = false;
    rawRotateX.set(8);
    rawRotateY.set(-14);
  };

  const renderProductModel = () => {
    switch (config.productId) {
      case 'ceramic-mug': {
        const isHeartHandle = config.materialId === 'ceramic-heart-gloss';
        const imgSrc = isHeartHandle ? STUDIO_ASSETS.mugCouple : STUDIO_ASSETS.mugLiberation;
        return (
          <div className="relative w-52 h-36 rounded-xl overflow-hidden shadow-[0_20px_35px_rgba(0,0,0,0.55)] border border-white/15 bg-white">
            <Image
              src={imgSrc}
              alt={productName}
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/25 pointer-events-none" />
          </div>
        );
      }

      case 'polo-sublimation':
        return (
          <div className="relative w-44 h-40 rounded-xl overflow-hidden shadow-[0_22px_38px_rgba(0,0,0,0.6)] border border-white/15 bg-[#E2E8F0]">
            <Image
              src={STUDIO_ASSETS.blankPolo}
              alt={productName}
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[40%] aspect-[4/3] overflow-hidden rounded-[2px] mix-blend-multiply opacity-95">
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Họa tiết Sài Gòn Skyline"
                fill
                referrerPolicy="no-referrer"
                className="object-cover contrast-110 saturate-125"
              />
            </div>
          </div>
        );

      case 'canvas-tote':
        return (
          <div className="relative flex flex-col items-center">
            <div className="w-14 h-7 border-[5px] border-b-0 border-[#D8D0C5] rounded-t-full -mb-1" />
            <div className="relative w-32 h-32 rounded-b-md bg-[#F7F4EE] border border-[#D4CBBF] shadow-[0_22px_36px_rgba(0,0,0,0.55)] p-2.5 flex flex-col justify-between">
              <div className="relative w-full h-22 rounded-[2px] overflow-hidden">
                <Image
                  src={STUDIO_ASSETS.saigonArtwork}
                  alt="Túi Canvas Sài Gòn"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between text-[8px] font-mono-tabular text-[#263344]">
                <span>CANVAS</span>
                <span className="text-[#F37021] font-bold">340GSM</span>
              </div>
            </div>
          </div>
        );

      case 'aluminum-print':
        return (
          <div className="relative w-52 h-36 rounded-md p-[3px] bg-gradient-to-br from-slate-100 via-slate-400 to-slate-700 shadow-[0_22px_38px_rgba(0,0,0,0.6)]">
            <div className="relative w-full h-full rounded-[4px] overflow-hidden bg-black">
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Tranh nhôm HD"
                fill
                referrerPolicy="no-referrer"
                className="object-cover contrast-110 saturate-115"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-white/30 pointer-events-none" />
            </div>
          </div>
        );

      case 'gift-combo-set':
        return (
          <div className="relative w-60 h-40 flex items-center justify-center">
            {/* Back layer: Polo */}
            <div
              className="absolute left-2 top-3 w-28 h-28 rounded-lg overflow-hidden border border-white/20 shadow-xl bg-white"
              style={{ transform: 'translateZ(-18px) rotate(-6deg)' }}
            >
              <Image
                src={STUDIO_ASSETS.blankPolo}
                alt="Áo Polo Combo"
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
            {/* Right layer: Tote preview */}
            <div
              className="absolute right-2 top-2 w-28 h-28 rounded-lg overflow-hidden border border-[#F37021]/40 shadow-xl bg-[#F7F4EE] p-1.5"
              style={{ transform: 'translateZ(-8px) rotate(7deg)' }}
            >
              <div className="relative w-full h-full rounded overflow-hidden">
                <Image
                  src={STUDIO_ASSETS.saigonArtwork}
                  alt="Túi Canvas Combo"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            </div>
            {/* Front hero layer: Ceramic Mug pair */}
            <div
              className="relative z-10 mt-8 w-36 h-24 rounded-lg overflow-hidden border-2 border-[#F37021] shadow-[0_18px_32px_rgba(0,0,0,0.65)] bg-white"
              style={{ transform: 'translateZ(24px)' }}
            >
              <Image
                src={STUDIO_ASSETS.mugLiberation}
                alt="Ly sứ Combo Quà Tặng"
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </div>
        );

      case 'business-card-set':
      case 'catalogue-brochure':
        return (
          <div className="relative w-52 h-36 flex items-center justify-center">
            <div
              className="absolute right-3 top-2 w-32 h-24 rounded-md bg-white border border-slate-200 shadow-lg p-3 flex flex-col justify-between"
              style={{ transform: 'translateZ(-12px) rotate(6deg)' }}
            >
              <div className="relative h-5 w-20">
                <Image
                  src={STUDIO_ASSETS.logoLight}
                  alt="TNL Stationery"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-contain object-left"
                />
              </div>
              <div className="h-1 w-full bg-[#F37021]" />
            </div>
            <div
              className="relative z-10 -ml-10 mt-8 w-36 h-22 rounded-md bg-[#263344] border border-white/20 shadow-[0_18px_32px_rgba(0,0,0,0.65)] p-3 flex flex-col justify-between"
              style={{ transform: 'translateZ(20px) rotate(-4deg)' }}
            >
              <div className="relative h-5 w-20">
                <Image
                  src={STUDIO_ASSETS.logoDark}
                  alt="Danh thiếp TNL"
                  fill
                  referrerPolicy="no-referrer"
                  className="object-contain object-left"
                />
              </div>
              <div className="flex justify-between text-[8px] font-mono-tabular text-white/75">
                <span>{config.productId === 'catalogue-brochure' ? '16 TRANG' : '320 GSM'}</span>
                <span className="text-[#FF8C42]">CMYK+SPOT</span>
              </div>
            </div>
          </div>
        );

      case 'rigid-magnet-box':
      case 'luxury-paper-bag':
        return (
          <div className="relative w-48 h-32 rounded-lg bg-[#263344] border border-white/15 shadow-[0_22px_38px_rgba(0,0,0,0.65)] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="h-1 w-10 bg-[#F37021]" />
              <span className="text-[9px] font-mono-tabular text-white/60">
                {config.productId === 'rigid-magnet-box' ? 'RIGID 2.5MM' : 'LUXURY BAG'}
              </span>
            </div>
            <div className="relative h-9 w-32 mx-auto">
              <Image
                src={STUDIO_ASSETS.logoDark}
                alt={productName}
                fill
                referrerPolicy="no-referrer"
                className="object-contain"
              />
            </div>
            <div className="h-2 -mx-4 -mb-4 rounded-b-lg bg-[#0F172A] border-t border-[#F37021]/70" />
          </div>
        );

      default:
        return (
          <div className="relative w-52 h-36 rounded-md overflow-hidden border border-white/20 shadow-[0_22px_38px_rgba(0,0,0,0.6)]">
            <Image
              src={STUDIO_ASSETS.saigonArtwork}
              alt="Tranh quảng cáo UV Formex"
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-black/70 px-2.5 py-1 text-[9px] font-mono-tabular text-white flex justify-between">
              <span>UV FORMEX 5MM</span>
              <span className="text-[#FF8C42]">1440 DPI</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative h-56 w-full overflow-hidden bg-[#0F172A] select-none cursor-grab active:cursor-grabbing border-b border-white/10 ${
        isExpress ? 'ring-1 ring-inset ring-[#F37021]/50' : ''
      }`}
    >
      {/* Subtle architectural dark studio grid & radial spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(243,112,33,0.18), rgba(15,23,42,0) 64%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 24px 24px, 24px 24px',
        }}
      />

      {/* Top HUD */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-3 text-[11px] font-mono-tabular text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <Rotate3d className="w-3.5 h-3.5 text-[#F37021]" />
          <span>Mô phỏng 3D trực tiếp · Kéo để xoay</span>
        </span>
        <span className="text-[#FF8C42] font-semibold">
          ×{config.quantity} {unitLabel}
        </span>
      </div>

      {/* Interactive 3D Perspective Stage */}
      <div
        className="relative z-10 flex h-40 w-full items-center justify-center"
        style={{ perspective: '950px' }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${config.productId}-${config.materialId}`}
            initial={{ opacity: 0, scale: 0.86, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -10 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                  }
            }
            className="relative flex items-center justify-center"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative"
            >
              {renderProductModel()}

              {/* Foil / UV Spot Dynamic Specular Sweep */}
              {(hasFoil || hasUvSpot) && !prefersReducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ x: ['-120%', '140%'] }}
                  transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
                >
                  <div
                    className={`h-full w-16 -skew-x-24 blur-[2px] ${
                      hasFoil
                        ? 'bg-gradient-to-r from-transparent via-amber-300/60 to-transparent'
                        : 'bg-gradient-to-r from-transparent via-white/45 to-transparent'
                    }`}
                  />
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Active Finishing Telemetry Strip */}
      <div className="absolute inset-x-0 bottom-2.5 z-20 flex items-center justify-between gap-2 px-4 text-[10px] font-mono-tabular text-slate-300">
        <div className="flex flex-wrap items-center gap-2 truncate">
          {hasFoil && (
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Sparkles className="w-3 h-3" />
              <span>Ép kim</span>
            </span>
          )}
          {hasUvSpot && <span className="text-sky-300">UV định hình</span>}
          {hasTwoSides && <span className="text-[#FF8C42]">Ép 2 mặt</span>}
          {hasGiftBox && <span className="text-emerald-300">Hộp quà</span>}
          {!hasFoil && !hasUvSpot && !hasTwoSides && !hasGiftBox && (
            <span className="text-slate-400">Hoàn thiện tiêu chuẩn xưởng</span>
          )}
        </div>

        {(config.productId === 'ceramic-mug' || config.productId === 'gift-combo-set') &&
          onInspectMug3D && (
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onInspectMug3D}
              className="text-[#FF8C42] hover:text-white underline underline-offset-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              Mở Studio Ly 3D
            </button>
          )}
      </div>
    </div>
  );
}
