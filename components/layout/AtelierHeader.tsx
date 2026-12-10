'use client';

import React from 'react';
import Image from 'next/image';
import { Monitor, Moon, Sun } from 'lucide-react';
import { STUDIO_ASSETS } from '@/lib/studio-data';
import { ThemeMode, useTheme } from '@/components/providers/ThemeProvider';

const NAV_LINKS = [
  { href: '#quy-trinh-3d', label: 'Quy trình 3D' },
  { href: '#bao-gia', label: 'Báo giá' },
  { href: '#ep-ly-su-3d', label: 'Ép ly 3D' },
  { href: '#an-pham', label: 'Ấn phẩm' },
  { href: '#bang-mau', label: 'Bảng màu' },
];

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'system', label: 'Hệ thống', icon: Monitor },
  { id: 'light', label: 'Sáng', icon: Sun },
  { id: 'dark', label: 'Tối', icon: Moon },
];

export function AtelierHeader() {
  const { mode, setMode, mounted } = useTheme();

  return (
    <header className="no-print fixed top-0 inset-x-0 z-40 h-16 bg-[#F8FAFC]/92 dark:bg-[#111827]/92 border-b border-[#263344]/12 dark:border-white/10">
      <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single Clean Brand Mark (Auto-switches Light / Dark Logo) */}
        <a
          href="#quy-trinh-3d"
          aria-label="TNL DESIGN & PRINT — Trang chủ"
          className="relative h-9 w-36 sm:w-40 shrink-0 block"
        >
          <Image
            src={STUDIO_ASSETS.logoLight}
            alt="TNL DESIGN & PRINT"
            fill
            priority
            referrerPolicy="no-referrer"
            className="object-contain object-left block dark:hidden"
          />
          <Image
            src={STUDIO_ASSETS.logoDark}
            alt="TNL DESIGN & PRINT"
            fill
            priority
            referrerPolicy="no-referrer"
            className="object-contain object-left hidden dark:block"
          />
        </a>

        {/* Zone 2: 4 Concise Single-Line Text Navigation Links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#475569] dark:text-[#CBD5E1]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 py-1 hover:text-[#263344] dark:hover:text-white transition-colors border-b-2 border-transparent hover:border-[#F37021]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 3-State Theme Switcher + Primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <div
            role="radiogroup"
            aria-label="Chế độ giao diện"
            className="inline-flex items-center p-0.5 rounded-full bg-white/80 dark:bg-[#1E293B]/80 border border-[#263344]/15 dark:border-white/14"
          >
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isSelected = mounted && mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setMode(opt.id)}
                  title={opt.label}
                  className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#263344] dark:bg-[#F37021] text-white'
                      : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#263344] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <a
            href="#dat-in-nhanh"
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            Gửi file in
          </a>
        </div>
      </div>
    </header>
  );
}
