'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';

function subscribePointerMedia(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  const media = window.matchMedia('(pointer: fine)');
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getFinePointerSnapshot() {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(pointer: fine)').matches;
}

/**
 * Provides subtle continuous ambient motion across the entire page:
 * 1. Magnetic CMYK + #F37021 ink-trail glow cursor on fine-pointer desktops.
 * 2. Margin-bound registration crosshairs (+), Pantone swatches, crop marks,
 *    and rotating TNL sun-arc shards reacting smoothly to scroll velocity.
 */
export function AmbientAtelierMotion() {
  const prefersReduced = useReducedMotion();
  const finePointer = useSyncExternalStore(
    subscribePointerMedia,
    getFinePointerSnapshot,
    () => false
  );

  const mouseX = useMotionValue(-120);
  const mouseY = useMotionValue(-120);
  const smoothX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.45 });
  const smoothY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.45 });
  const trailX = useSpring(mouseX, { stiffness: 120, damping: 22, mass: 0.85 });
  const trailY = useSpring(mouseY, { stiffness: 120, damping: 22, mass: 0.85 });

  const { scrollY, scrollYProgress } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { stiffness: 180, damping: 32 });

  const parallaxSlow = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const parallaxMedium = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const arcRotate = useTransform(scrollYProgress, [0, 1], [0, 260]);
  const velocityTilt = useTransform(smoothVelocity, [-1800, 0, 1800], [-14, 0, 14]);

  useEffect(() => {
    if (prefersReduced || !finePointer) return;

    const onMove = (e: PointerEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [finePointer, mouseX, mouseY, prefersReduced]);

  if (prefersReduced) return null;

  return (
    <div aria-hidden="true" className="no-print pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* 1. Magnetic Cursor with CMYK + #F37021 Ink-Trail Glow (Desktop only) */}
      {finePointer && (
        <>
          <motion.div
            style={{ x: trailX, y: trailY }}
            className="fixed top-0 left-0 -ml-10 -mt-10 w-20 h-20 rounded-full opacity-25 dark:opacity-30 blur-xl"
          >
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  'conic-gradient(from 0deg, #F37021, #00AEEF, #EC008C, #FFF200, #F37021)',
              }}
            />
          </motion.div>

          <motion.div
            style={{ x: smoothX, y: smoothY }}
            className="fixed top-0 left-0 -ml-2 -mt-2 w-4 h-4 rounded-full border border-[#F37021]/80 flex items-center justify-center"
          >
            <span className="w-1 h-1 rounded-full bg-[#F37021]" />
          </motion.div>
        </>
      )}

      {/* 2. Margin-Bound Scroll-Velocity Parallax Registration Crosshairs & Shards */}
      <motion.div
        style={{ y: parallaxSlow, rotate: velocityTilt }}
        className="hidden 2xl:flex fixed left-5 top-[34%] flex-col items-center gap-6 opacity-40 dark:opacity-35"
      >
        <div className="relative w-5 h-5 text-[#263344] dark:text-white">
          <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
          <span className="absolute inset-y-0 left-1/2 w-px bg-current" />
          <span className="absolute inset-1 rounded-full border border-current" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="w-2.5 h-5 rounded-[1px] bg-[#00AEEF]" />
          <span className="w-2.5 h-5 rounded-[1px] bg-[#EC008C]" />
          <span className="w-2.5 h-5 rounded-[1px] bg-[#FFF200]" />
          <span className="w-2.5 h-5 rounded-[1px] bg-[#F37021]" />
        </div>
      </motion.div>

      <motion.div
        style={{ y: parallaxMedium, rotate: arcRotate }}
        className="hidden 2xl:block fixed right-5 top-[58%] opacity-35 dark:opacity-30"
      >
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#F37021]" />
          <div className="absolute inset-2.5 rounded-full border border-[#263344] dark:border-white/60" />
        </div>
      </motion.div>
    </div>
  );
}
