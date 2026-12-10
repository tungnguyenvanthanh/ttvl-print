'use client';

import { useRef, type MouseEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  spotlightColor?: string;
  spotlightOpacity?: number;
}

export default function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7.5,
  spotlightColor = 'rgba(243, 112, 33, 0.17)',
  spotlightOpacity = 1,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);
  const hoverAlpha = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 260, damping: 24, mass: 0.4 });
  const rotateY = useSpring(rawRotateY, { stiffness: 260, damping: 24, mass: 0.4 });
  const smoothAlpha = useSpring(hoverAlpha, { stiffness: 220, damping: 26 });

  const spotlightBackground = useMotionTemplate`radial-gradient(360px circle at ${spotX}% ${spotY}%, ${spotlightColor}, transparent 72%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    const tiltY = (px - 0.5) * 2 * maxTilt;
    const tiltX = (0.5 - py) * 2 * maxTilt;

    rawRotateX.set(tiltX);
    rawRotateY.set(tiltY);
    spotX.set(px * 100);
    spotY.set(py * 100);
    hoverAlpha.set(spotlightOpacity);
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    hoverAlpha.set(0);
  };

  return (
    <div style={{ perspective: '1100px' }} className="h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className={`relative h-full will-change-transform ${className}`}
      >
        {children}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{
              background: spotlightBackground,
              opacity: smoothAlpha,
            }}
            className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]"
          />
        )}
      </motion.div>
    </div>
  );
}
