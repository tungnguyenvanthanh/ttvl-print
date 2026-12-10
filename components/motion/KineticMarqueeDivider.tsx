'use client';

import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

interface KineticMarqueeDividerProps {
  variant?: 'sublimation' | 'craft' | 'atelier';
}

const RIBBON_ITEMS_PRIMARY = [
  'IN CHUYỂN NHIỆT THĂNG HOA',
  'ÉP LY SỨ 360°',
  'ÁO THUN POLO',
  'TÚI CANVAS 340GSM',
  'TRANH NHÔM HD',
  'BAO BÌ HỘP CỨNG',
];

const RIBBON_ITEMS_SECONDARY = [
  'EPSON SURECOLOR SC-F530',
  'MỰC THĂNG HOA CMYK 4 KÊNH',
  'ÉP NHIỆT 185°C · 180 GIÂY',
  'CÁN BÓNG · ÉP KIM VÀNG',
  'GIAO NHANH TOÀN QUỐC',
  'TNL DESIGN & PRINT ATELIER',
];

const SUN_SEGMENTS = [0, 45, 90, 135, 180, 225, 270, 315];

function TnlSunArcMark({ reverse = false }: { reverse?: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { rotate: reverse ? -360 : 360 }}
      transition={{
        duration: 14,
        repeat: Infinity,
        ease: 'linear',
      }}
      className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center"
    >
      {SUN_SEGMENTS.map((deg, idx) => (
        <span
          key={deg}
          className="absolute left-1/2 top-1/2 block w-[2.5px] rounded-[1px] bg-[#F37021]"
          style={{
            height: idx % 2 === 0 ? '6px' : '4.5px',
            transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-6.5px)`,
            opacity: idx < 6 ? 1 : 0.35,
          }}
        />
      ))}
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF8C42]" />
    </motion.span>
  );
}

export default function KineticMarqueeDivider({
  variant = 'sublimation',
}: KineticMarqueeDividerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollY, scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 38,
    stiffness: 240,
    mass: 0.4,
  });

  const topShift = useTransform(smoothVelocity, [-1800, 1800], [-36, 36]);
  const bottomShift = useTransform(smoothVelocity, [-1800, 1800], [36, -36]);
  const dropletOffsetA = useTransform(scrollYProgress, [0, 1], [-22, 22]);
  const dropletOffsetB = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const markRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);

  const topBandBg =
    variant === 'craft'
      ? 'bg-[#F37021] text-white border-[#D95B12]'
      : 'bg-[#162030] text-white border-white/10';

  const bottomBandBg =
    variant === 'atelier'
      ? 'bg-[#263344] text-slate-100 border-white/10'
      : 'bg-white text-[#263344] border-[#263344]/12 dark:bg-[#0E1624] dark:text-slate-100 dark:border-white/10';

  const tiltAngle =
    variant === 'craft'
      ? 'rotate-[0.9deg]'
      : variant === 'atelier'
        ? '-rotate-[0.7deg]'
        : '-rotate-[1.1deg]';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative w-full overflow-hidden py-6 sm:py-8 select-none bg-[#F8FAFC] dark:bg-[#0B1220]"
    >
      {/* Parallax CMYK registration crosshairs & ink droplets */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: dropletOffsetA, rotate: markRotate }}
        className="pointer-events-none absolute left-[6%] top-2 z-20 hidden sm:flex items-center justify-center font-mono text-sm font-bold text-[#00AEEF]/75"
      >
        +
      </motion.div>
      <motion.div
        style={prefersReducedMotion ? undefined : { y: dropletOffsetB }}
        className="pointer-events-none absolute left-[24%] bottom-1.5 z-20 hidden md:block h-2.5 w-2.5 rounded-full bg-[#EC008C]/70 shadow-[0_0_12px_rgba(236,0,140,0.45)]"
      />
      <motion.div
        style={prefersReducedMotion ? undefined : { y: dropletOffsetA }}
        className="pointer-events-none absolute right-[22%] top-1.5 z-20 hidden md:block h-2.5 w-2.5 rotate-45 bg-[#FFF200]/85 shadow-[0_0_12px_rgba(255,242,0,0.45)]"
      />
      <motion.div
        style={prefersReducedMotion ? undefined : { y: dropletOffsetB, rotate: markRotate }}
        className="pointer-events-none absolute right-[7%] bottom-2 z-20 hidden sm:flex items-center justify-center font-mono text-sm font-bold text-[#F37021]/80"
      >
        +
      </motion.div>

      <div className={`relative -mx-8 space-y-2 ${tiltAngle}`}>
        {/* Band 1: Leftward continuous kinetic track */}
        <div className={`border-y py-2.5 shadow-sm overflow-hidden ${topBandBg}`}>
          <motion.div
            style={prefersReducedMotion ? undefined : { x: topShift }}
            className="flex w-max"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { x: ['0%', '-50%'] }}
              transition={{
                duration: 28,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="flex shrink-0 items-center gap-6 pr-6"
            >
              {[0, 1].map((dupIdx) => (
                <div key={dupIdx} className="flex shrink-0 items-center gap-6">
                  {RIBBON_ITEMS_PRIMARY.map((text, itemIdx) => (
                    <div
                      key={`${dupIdx}-${itemIdx}`}
                      className="flex shrink-0 items-center gap-5"
                    >
                      <span className="font-heading text-xs sm:text-[13px] font-bold tracking-[0.2em] uppercase whitespace-nowrap">
                        {text}
                      </span>
                      <TnlSunArcMark />
                    </div>
                  ))}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Band 2: Rightward counter-scrolling kinetic track */}
        <div className={`border-y py-2 overflow-hidden ${bottomBandBg}`}>
          <motion.div
            style={prefersReducedMotion ? undefined : { x: bottomShift }}
            className="flex w-max"
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { x: ['-50%', '0%'] }}
              transition={{
                duration: 34,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="flex shrink-0 items-center gap-6 pr-6"
            >
              {[0, 1].map((dupIdx) => (
                <div key={dupIdx} className="flex shrink-0 items-center gap-6">
                  {RIBBON_ITEMS_SECONDARY.map((text, itemIdx) => {
                    const dotColor =
                      itemIdx % 4 === 0
                        ? '#00AEEF'
                        : itemIdx % 4 === 1
                          ? '#EC008C'
                          : itemIdx % 4 === 2
                            ? '#FFF200'
                            : '#F37021';
                    return (
                      <div
                        key={`${dupIdx}-${itemIdx}`}
                        className="flex shrink-0 items-center gap-5"
                      >
                        <span className="font-mono text-[11px] font-semibold tracking-[0.18em] uppercase whitespace-nowrap opacity-85">
                          {text}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: dotColor }}
                          />
                          <TnlSunArcMark reverse />
                        </span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
