'use client';

import React from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const ROW_ONE_ITEMS = [
  'IN CHUYỂN NHIỆT THĂNG HOA',
  'ÉP LY SỨ 360°',
  'ÁO THUN POLO',
  'TÚI CANVAS 340GSM',
  'TRANH NHÔM HD',
  'BAO BÌ HỘP CỨNG',
];

const ROW_TWO_ITEMS = [
  'EPSON ULTRACHROME DS',
  'CHUẨN MÀU ICC 99%',
  'ÉP KIM NHŨ VÀNG',
  'IN UV KHỔ LỚN 60×90',
  'BĂNG KEO KAPTON 260°C',
  'LẤY GẤP TRONG NGÀY',
];

function SunArcGlyph() {
  return (
    <span
      aria-hidden="true"
      className="inline-block w-3.5 h-3.5 rounded-full border-2 border-dashed border-[#F37021] shrink-0"
    />
  );
}

interface KineticMarqueeDividerProps {
  variant?: 'angled' | 'straight';
}

export function KineticMarqueeDivider({ variant = 'angled' }: KineticMarqueeDividerProps) {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const shiftLeft = useTransform(scrollYProgress, [0, 1], ['0%', '-24%']);
  const shiftRight = useTransform(scrollYProgress, [0, 1], ['-22%', '4%']);

  return (
    <div
      aria-hidden="true"
      className={`no-print relative overflow-hidden py-5 select-none border-y border-[#263344]/12 dark:border-white/10 bg-[#162030] dark:bg-[#0B111E] ${
        variant === 'angled' ? '-skew-y-1 my-2' : ''
      }`}
    >
      {/* Row 1: Counter-scrolling left */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftLeft }}
        className="flex items-center gap-6 whitespace-nowrap will-change-transform"
      >
        {[...ROW_ONE_ITEMS, ...ROW_ONE_ITEMS, ...ROW_ONE_ITEMS].map((item, idx) => (
          <span
            key={`r1-${idx}`}
            className="inline-flex items-center gap-6 font-display text-sm sm:text-base font-bold tracking-wider text-white/90"
          >
            <span>{item}</span>
            <SunArcGlyph />
          </span>
        ))}
      </motion.div>

      {/* Row 2: Counter-scrolling right */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftRight }}
        className="mt-2.5 flex items-center gap-6 whitespace-nowrap will-change-transform"
      >
        {[...ROW_TWO_ITEMS, ...ROW_TWO_ITEMS, ...ROW_TWO_ITEMS].map((item, idx) => (
          <span
            key={`r2-${idx}`}
            className="inline-flex items-center gap-6 font-mono-tabular text-xs sm:text-sm font-semibold tracking-widest text-[#FF8C42]/90"
          >
            <span>{item}</span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-[#00AEEF]" />
              <span className="w-1.5 h-1.5 bg-[#EC008C]" />
              <span className="w-1.5 h-1.5 bg-[#FFF200]" />
            </span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
