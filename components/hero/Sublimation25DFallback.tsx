'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { STUDIO_ASSETS } from '@/lib/studio-data';

interface Sublimation25DFallbackProps {
  activePhase: number;
}

export function Sublimation25DFallback({ activePhase }: Sublimation25DFallbackProps) {
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-[#141D2B] dark:bg-[#0C1320]">
      <div className="relative w-full max-w-3xl aspect-[16/10] flex items-center justify-center px-6">
        {/* Phase 0: Epson SC-F530 Printing Saigon Transfer Sheet */}
        {activePhase === 0 && (
          <motion.div
            key="p0"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative w-full max-w-xl"
          >
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden border border-white/12 bg-[#1E293B]">
              <Image
                src={STUDIO_ASSETS.epsonPrinter}
                alt="Máy in chuyển nhiệt Epson SureColor SC-F530"
                fill
                referrerPolicy="no-referrer"
                className="object-contain p-4"
              />
            </div>
            <motion.div
              initial={{ y: -24, opacity: 0.2 }}
              animate={{ y: 16, opacity: 1 }}
              transition={{ duration: 0.9, repeat: Infinity, repeatType: 'reverse' }}
              className="mx-auto -mt-12 relative z-10 w-56 aspect-[4/3] rounded-md overflow-hidden border-2 border-[#F37021] shadow-lg bg-white"
            >
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Bản in chuyển nhiệt Sài Gòn Skyline"
                fill
                referrerPolicy="no-referrer"
                className="object-cover contrast-125 saturate-150"
              />
            </motion.div>
          </motion.div>
        )}

        {/* Phase 1: Saigon Artwork Aligning onto Blank White Polo */}
        {activePhase === 1 && (
          <motion.div
            key="p1"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative w-80 sm:w-96 aspect-square rounded-xl overflow-hidden border border-white/15 bg-[#1E293B]"
          >
            <Image
              src={STUDIO_ASSETS.blankPolo}
              alt="Áo Polo trắng cổ sọc đen đỏ"
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <motion.div
              animate={{ y: [-12, 2, -12] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[42%] aspect-[4/3] rounded border-2 border-dashed border-[#F37021] overflow-hidden shadow-md"
            >
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Căn chỉnh bản in Sài Gòn"
                fill
                referrerPolicy="no-referrer"
                className="object-cover contrast-125 saturate-150"
              />
            </motion.div>
          </motion.div>
        )}

        {/* Phase 2: Clamshell Heat Press 200°C */}
        {activePhase === 2 && (
          <motion.div
            key="p2"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="relative w-80 sm:w-[420px] aspect-square rounded-xl overflow-hidden border border-[#F37021]/45 bg-[#1E293B]"
          >
            <Image
              src={STUDIO_ASSETS.heatPress}
              alt="Máy ép nhiệt phẳng 40x60cm đệm silicone đỏ"
              fill
              referrerPolicy="no-referrer"
              className="object-contain p-5"
            />
            <div
              className="absolute inset-x-10 bottom-16 h-16 rounded-full blur-2xl opacity-55 pointer-events-none"
              style={{ background: 'radial-gradient(circle, #F37021 0%, transparent 70%)' }}
            />
          </motion.div>
        )}

        {/* Phase 3: Final Reveal — Finished Saigon Skyline White Polo */}
        {activePhase === 3 && (
          <motion.div
            key="p3"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative w-80 sm:w-[400px] aspect-square rounded-xl overflow-hidden border-2 border-[#F37021] bg-[#1E293B]"
          >
            <Image
              src={STUDIO_ASSETS.blankPolo}
              alt="Thành phẩm Áo Polo Sài Gòn Skyline"
              fill
              referrerPolicy="no-referrer"
              className="object-cover"
            />
            <div className="absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2 w-[45%] aspect-[4/3] rounded-sm overflow-hidden mix-blend-multiply">
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Họa tiết Sài Gòn Skyline đã ép nhiệt"
                fill
                referrerPolicy="no-referrer"
                className="object-cover contrast-125 saturate-150 brightness-95"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
