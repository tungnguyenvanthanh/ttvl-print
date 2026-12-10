'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowUp,
  Mail,
  MapPin,
  Music2,
  Phone,
  Plus,
  Youtube,
} from 'lucide-react';
import { STUDIO_CONTACT } from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';

type SatelliteKind =
  | 'phone'
  | 'zalo'
  | 'facebook'
  | 'youtube'
  | 'tiktok'
  | 'email'
  | 'map';

interface SatelliteItem {
  id: SatelliteKind;
  label: string;
  sublabel: string;
  bgClass: string;
  ringColor: string;
  haloBorder: string;
  x: number;
  y: number;
  href?: string;
  external?: boolean;
}

const SATELLITE_ITEMS: SatelliteItem[] = [
  // Inner arc (bursts first from top-to-bottom along the left of "+")
  {
    id: 'phone',
    label: 'Gọi Hotline Xưởng',
    sublabel: STUDIO_CONTACT.hotline,
    bgClass: 'bg-[#D5133A] hover:bg-[#E11D48] text-white',
    ringColor: 'rgba(213, 19, 58, 0.55)',
    haloBorder: 'ring-[#D5133A]/35',
    x: -14,
    y: -74,
    href: STUDIO_CONTACT.hotlineHref,
  },
  {
    id: 'zalo',
    label: 'Chat Zalo Báo Giá',
    sublabel: 'Phản hồi trong 3 phút',
    bgClass: 'bg-[#0068FF] hover:bg-[#005AE0] text-white',
    ringColor: 'rgba(0, 104, 255, 0.55)',
    haloBorder: 'ring-[#0068FF]/35',
    x: -68,
    y: -44,
    href: STUDIO_CONTACT.zaloHref,
    external: true,
  },
  {
    id: 'facebook',
    label: 'Fanpage TNL Design & Print',
    sublabel: 'Xem mẫu ấn phẩm mới',
    bgClass: 'bg-[#1877F2] hover:bg-[#1466D2] text-white',
    ringColor: 'rgba(24, 119, 242, 0.55)',
    haloBorder: 'ring-[#1877F2]/35',
    x: -90,
    y: 8,
  },
  {
    id: 'youtube',
    label: 'Video Xưởng Ép Nhiệt HD',
    sublabel: 'Quy trình thực tế TNL',
    bgClass: 'bg-[#FF002B] hover:bg-[#E00026] text-white',
    ringColor: 'rgba(255, 0, 43, 0.55)',
    haloBorder: 'ring-[#FF002B]/35',
    x: -70,
    y: 60,
  },
  // Outer arc (sweeps gracefully around the inner arc)
  {
    id: 'tiktok',
    label: 'TikTok Studio 3D TNL',
    sublabel: 'Cận cảnh in chuyển nhiệt',
    bgClass: 'bg-[#131B2E] hover:bg-[#1E293B] text-white',
    ringColor: 'rgba(30, 41, 59, 0.55)',
    haloBorder: 'ring-slate-500/40',
    x: -44,
    y: -132,
  },
  {
    id: 'email',
    label: 'Gửi Email Báo Giá',
    sublabel: STUDIO_CONTACT.email,
    bgClass: 'bg-[#0A8F82] hover:bg-[#0D9488] text-white',
    ringColor: 'rgba(10, 143, 130, 0.55)',
    haloBorder: 'ring-[#0A8F82]/35',
    x: -144,
    y: -40,
    href: `mailto:${STUDIO_CONTACT.email}`,
  },
  {
    id: 'map',
    label: 'Địa Chỉ Xưởng Quận 3',
    sublabel: STUDIO_CONTACT.address,
    bgClass: 'bg-[#F35A21] hover:bg-[#F37021] text-white',
    ringColor: 'rgba(243, 90, 33, 0.55)',
    haloBorder: 'ring-[#F35A21]/35',
    x: -132,
    y: 80,
  },
];

function renderSatelliteIcon(id: SatelliteKind) {
  switch (id) {
    case 'phone':
      return <Phone className="w-[19px] h-[19px] stroke-[2.2]" />;
    case 'zalo':
      return (
        <span className="text-[11px] font-extrabold tracking-tight leading-none select-none">
          Zalo
        </span>
      );
    case 'facebook':
      return (
        <span className="text-[19px] font-black leading-none select-none font-sans">
          f
        </span>
      );
    case 'youtube':
      return <Youtube className="w-[19px] h-[19px] stroke-[2.1]" />;
    case 'tiktok':
      return <Music2 className="w-[18px] h-[18px] stroke-[2.2]" />;
    case 'email':
      return <Mail className="w-[18px] h-[18px] stroke-[2.1]" />;
    case 'map':
      return <MapPin className="w-[19px] h-[19px] stroke-[2.1]" />;
  }
}

function RadarWaves({
  color,
  disabled,
  delayOffset = 0,
  compact = false,
}: {
  color: string;
  disabled: boolean;
  delayOffset?: number;
  compact?: boolean;
}) {
  if (disabled) return null;

  return (
    <>
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{ backgroundColor: color }}
        initial={{ scale: 1, opacity: 0.52 }}
        animate={{
          scale: compact ? [1, 1.52] : [1, 1.72],
          opacity: [0.52, 0],
        }}
        transition={{
          duration: compact ? 1.85 : 2.1,
          repeat: Infinity,
          ease: 'easeOut',
          delay: delayOffset,
        }}
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full border-2"
        style={{ borderColor: color }}
        initial={{ scale: 1, opacity: 0.55 }}
        animate={{
          scale: compact ? [1, 1.68] : [1, 1.92],
          opacity: [0.55, 0],
        }}
        transition={{
          duration: compact ? 1.85 : 2.1,
          repeat: Infinity,
          ease: 'easeOut',
          delay: delayOffset + (compact ? 0.65 : 0.8),
        }}
      />
    </>
  );
}

export function FloatingContactDock() {
  const [fabOpen, setFabOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const { showToast } = useStudioWorkspace();

  // Scroll-driven circular progress border for the Scroll-to-Top button
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    restDelta: 0.001,
  });
  const progressDeg = useTransform(smoothProgress, [0, 1], [0, 360]);
  const progressBackground = useMotionTemplate`conic-gradient(#D5133A ${progressDeg}deg, rgba(148, 163, 184, 0.28) ${progressDeg}deg)`;

  // Close radial menu on Escape key or click outside
  useEffect(() => {
    if (!fabOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFabOpen(false);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setFabOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [fabOpen]);

  const copyTextQuietly = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
  };

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSatelliteClick = (item: SatelliteItem) => {
    setFabOpen(false);

    if (item.id === 'phone') {
      copyTextQuietly(STUDIO_CONTACT.hotline);
      showToast('Đang kết nối Hotline xưởng TNL', STUDIO_CONTACT.hotline);
      return;
    }

    if (item.id === 'zalo') {
      showToast('Mở Zalo tư vấn & nhận file in', STUDIO_CONTACT.zaloLabel);
      return;
    }

    if (item.id === 'email') {
      copyTextQuietly(STUDIO_CONTACT.email);
      showToast('Đã sao chép email nhận file in', STUDIO_CONTACT.email);
      return;
    }

    if (item.id === 'facebook') {
      scrollToSection('#an-pham');
      showToast('Thư viện ấn phẩm thực tế TNL', 'Cập nhật mẫu in mới nhất tại xưởng');
      return;
    }

    if (item.id === 'youtube') {
      scrollToSection('#tranh-nhom-hd');
      showToast('Video quy trình ép nhiệt thực tế', 'Xưởng Tranh Nhôm HD 200°C');
      return;
    }

    if (item.id === 'tiktok') {
      scrollToSection('#ep-ly-su-3d');
      showToast('Trải nghiệm Studio 3D in ly sứ', 'Xoay 360° trực tiếp trên trình duyệt');
      return;
    }

    if (item.id === 'map') {
      copyTextQuietly(STUDIO_CONTACT.address);
      const footer = document.querySelector('footer');
      if (footer) {
        footer.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }
      showToast('Đã sao chép địa chỉ xưởng in TNL', STUDIO_CONTACT.address);
    }
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const wiggleAnimation = prefersReducedMotion
    ? undefined
    : {
        rotate: [0, -14, 14, -11, 11, -5, 5, 0],
        scale: [1, 1.07, 1.04, 1.07, 1.03, 1, 1, 1],
      };

  const satelliteWiggleAnimation = prefersReducedMotion
    ? undefined
    : {
        rotate: [0, -11, 11, -8, 8, -3, 3, 0],
        scale: [1, 1.05, 1, 1.05, 1, 1, 1, 1],
      };

  return (
    <nav
      ref={dockRef}
      aria-label="Liên hệ nhanh và cuộn đầu trang"
      className="no-print fixed right-4 sm:right-5 bottom-5 z-50 flex flex-col items-center gap-3.5 select-none"
    >
      {/* 1. Floating Action Button (+) with 7 sequential radial satellite icons */}
      <div className="relative flex items-center justify-center">
        <AnimatePresence>
          {fabOpen &&
            SATELLITE_ITEMS.map((item, index) => {
              const total = SATELLITE_ITEMS.length;
              const openDelay = prefersReducedMotion ? 0 : index * 0.052;
              const closeDelay = prefersReducedMotion
                ? 0
                : (total - 1 - index) * 0.044;

              const commonClasses = `group relative flex items-center justify-center w-11 h-11 rounded-full ring-[3px] ${item.haloBorder} ${item.bgClass} shadow-[0_8px_22px_rgba(15,23,42,0.22)] transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021] cursor-pointer`;

              const innerContent = (
                <>
                  <RadarWaves
                    color={item.ringColor}
                    disabled={prefersReducedMotion}
                    delayOffset={index * 0.24}
                    compact
                  />
                  <motion.span
                    className="relative z-10 flex items-center justify-center"
                    animate={satelliteWiggleAnimation}
                    transition={{
                      duration: 1.05,
                      repeat: Infinity,
                      repeatDelay: 0.65 + (index % 3) * 0.22,
                      delay: openDelay + 0.35,
                      ease: 'easeInOut',
                    }}
                  >
                    {renderSatelliteIcon(item.id)}
                  </motion.span>
                  <span className="pointer-events-none absolute right-[calc(100%+10px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B]/95 text-white px-2.5 py-1.5 text-[11px] font-medium shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 z-30">
                    <span className="block font-semibold leading-tight">
                      {item.label}
                    </span>
                    <span className="block text-[10px] text-slate-300 leading-tight mt-0.5">
                      {item.sublabel}
                    </span>
                  </span>
                </>
              );

              return (
                <motion.div
                  key={item.id}
                  className="absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] z-20"
                  initial={{ x: 0, y: 0, scale: 0.18, opacity: 0 }}
                  animate={{
                    x: item.x,
                    y: item.y,
                    scale: 1,
                    opacity: 1,
                    transition: prefersReducedMotion
                      ? { duration: 0.14 }
                      : {
                          type: 'spring',
                          stiffness: 350,
                          damping: 22,
                          mass: 0.72,
                          delay: openDelay,
                        },
                  }}
                  exit={{
                    x: 0,
                    y: 0,
                    scale: 0.15,
                    opacity: 0,
                    transition: prefersReducedMotion
                      ? { duration: 0.12 }
                      : {
                          duration: 0.2,
                          ease: [0.4, 0, 1, 1],
                          delay: closeDelay,
                        },
                  }}
                >
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noopener noreferrer' : undefined}
                      aria-label={item.label}
                      onClick={() => handleSatelliteClick(item)}
                      className={commonClasses}
                    >
                      {innerContent}
                    </a>
                  ) : (
                    <button
                      type="button"
                      aria-label={item.label}
                      onClick={() => handleSatelliteClick(item)}
                      className={commonClasses}
                    >
                      {innerContent}
                    </button>
                  )}
                </motion.div>
              );
            })}
        </AnimatePresence>

        {/* Main "+" / "×" Trigger Button */}
        <button
          type="button"
          onClick={() => setFabOpen((prev) => !prev)}
          aria-expanded={fabOpen}
          aria-label={
            fabOpen ? 'Thu gọn kênh liên hệ' : 'Mở rộng tất cả kênh liên hệ'
          }
          className="group relative z-30 flex items-center justify-center w-[50px] h-[50px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#D5133A] hover:bg-[#E11D48] text-white ring-[4px] ring-[#D5133A]/25 shadow-[0_10px_26px_rgba(213,19,58,0.36)] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021]"
        >
          <RadarWaves
            color="rgba(213, 19, 58, 0.45)"
            disabled={prefersReducedMotion || fabOpen}
            delayOffset={0.15}
          />
          <motion.span
            className="relative z-10 flex items-center justify-center"
            animate={{
              rotate: fabOpen ? 45 : 0,
            }}
            transition={{
              type: 'spring',
              stiffness: 380,
              damping: 22,
            }}
          >
            <motion.span
              className="flex items-center justify-center"
              animate={
                fabOpen || prefersReducedMotion
                  ? { rotate: 0, scale: 1 }
                  : {
                      rotate: [0, -10, 10, -7, 7, 0],
                      scale: [1, 1.08, 1, 1.06, 1, 1],
                    }
              }
              transition={{
                duration: 1.0,
                repeat: fabOpen ? 0 : Infinity,
                repeatDelay: 1.4,
                ease: 'easeInOut',
              }}
            >
              <Plus className="w-6 h-6 stroke-[2.3]" />
            </motion.span>
          </motion.span>

          {!fabOpen && (
            <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B]/95 text-white px-2.5 py-1.5 text-[11px] font-semibold shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
              Kênh liên hệ nhanh
            </span>
          )}
        </button>
      </div>

      {/* 2. Direct Hotline Button (Continuous Radar Wave + Continuous Shake) */}
      <a
        href={STUDIO_CONTACT.hotlineHref}
        onClick={() => {
          copyTextQuietly(STUDIO_CONTACT.hotline);
          showToast('Gọi nhanh xưởng in TNL', STUDIO_CONTACT.hotline);
        }}
        aria-label={`Gọi hotline ${STUDIO_CONTACT.hotline}`}
        className="group relative z-20 flex items-center justify-center w-[50px] h-[50px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#D5133A] hover:bg-[#E11D48] text-white ring-[4px] ring-[#D5133A]/25 shadow-[0_10px_26px_rgba(213,19,58,0.34)] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021]"
      >
        <RadarWaves
          color="rgba(213, 19, 58, 0.52)"
          disabled={prefersReducedMotion}
          delayOffset={0}
        />
        <motion.span
          className="relative z-10 flex items-center justify-center"
          animate={wiggleAnimation}
          transition={{
            duration: 0.95,
            repeat: Infinity,
            repeatDelay: 0.45,
            ease: 'easeInOut',
          }}
        >
          <Phone className="w-[21px] h-[21px] stroke-[2.2]" />
        </motion.span>
        <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B]/95 text-white px-2.5 py-1.5 text-[11px] font-medium shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
          <span className="block font-semibold leading-tight">Hotline Xưởng</span>
          <span className="block text-[10px] font-mono-tabular text-[#FCA5A5] leading-tight mt-0.5">
            {STUDIO_CONTACT.hotline}
          </span>
        </span>
      </a>

      {/* 3. Direct Zalo Button (Continuous Radar Wave + Continuous Shake) */}
      <a
        href={STUDIO_CONTACT.zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          showToast('Mở Zalo gửi file in nhanh', STUDIO_CONTACT.zaloLabel);
        }}
        aria-label="Nhắn Zalo xưởng in TNL"
        className="group relative z-20 flex items-center justify-center w-[50px] h-[50px] sm:w-[52px] sm:h-[52px] rounded-full bg-[#0068FF] hover:bg-[#0058D6] text-white ring-[4px] ring-[#0068FF]/25 shadow-[0_10px_26px_rgba(0,104,255,0.34)] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021]"
      >
        <RadarWaves
          color="rgba(0, 104, 255, 0.5)"
          disabled={prefersReducedMotion}
          delayOffset={0.55}
        />
        <motion.span
          className="relative z-10 text-[13px] font-extrabold tracking-tight leading-none"
          animate={wiggleAnimation}
          transition={{
            duration: 0.95,
            repeat: Infinity,
            repeatDelay: 0.65,
            delay: 0.35,
            ease: 'easeInOut',
          }}
        >
          Zalo
        </motion.span>
        <span className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B]/95 text-white px-2.5 py-1.5 text-[11px] font-medium shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
          <span className="block font-semibold leading-tight">Chat Zalo OA</span>
          <span className="block text-[10px] text-sky-300 leading-tight mt-0.5">
            Gửi file &amp; nhận báo giá
          </span>
        </span>
      </a>

      {/* 4. Scroll-to-Top Button (Steady — NO shake, NO wave — Progressive Circular Scroll Border) */}
      <motion.div
        className="group relative z-20 p-[3px] rounded-full shadow-[0_8px_24px_rgba(15,23,42,0.14)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
        style={{ background: progressBackground }}
      >
        <button
          type="button"
          onClick={handleScrollTop}
          aria-label="Trượt lên đầu trang"
          className="relative flex items-center justify-center w-[44px] h-[44px] sm:w-[46px] sm:h-[46px] rounded-full bg-white dark:bg-[#1E293B] text-[#1E293B] dark:text-[#F8FAFC] hover:text-[#D5133A] dark:hover:text-[#F37021] transition-colors duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F37021]"
        >
          <ArrowUp className="w-5 h-5 stroke-[2.2]" />
          <span className="pointer-events-none absolute right-[calc(100%+14px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#1E293B]/95 text-white px-2.5 py-1.5 text-[11px] font-semibold shadow-lg border border-white/10 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150">
            Lên đầu trang
          </span>
        </button>
      </motion.div>
    </nav>
  );
}
