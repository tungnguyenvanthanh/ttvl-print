'use client';

import React from 'react';
import Image from 'next/image';
import { STUDIO_ASSETS, STUDIO_CONTACT } from '@/lib/studio-data';

export function AtelierFooter() {
  return (
    <footer className="no-print border-t border-[#263344]/12 dark:border-white/10 bg-white dark:bg-[#0D1320]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#263344]/10 dark:border-white/10">
          <div className="md:col-span-5">
            <div className="relative h-10 w-44">
              <Image
                src={STUDIO_ASSETS.logoLight}
                alt="TNL DESIGN & PRINT"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left block dark:hidden"
              />
              <Image
                src={STUDIO_ASSETS.logoDark}
                alt="TNL DESIGN & PRINT"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left hidden dark:block"
              />
            </div>
            <p className="mt-4 text-sm text-[#475569] dark:text-[#94A3B8] max-w-sm leading-relaxed">
              Xưởng thiết kế thương hiệu, in nhanh kỹ thuật số, gia công bao bì hộp cứng và in
              chuyển nhiệt Epson UltraChrome DS trực tiếp tại TP. Hồ Chí Minh.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <div className="font-display font-bold text-[#263344] dark:text-white">
              Điều hướng xưởng
            </div>
            <ul className="space-y-2 text-[#475569] dark:text-[#94A3B8]">
              <li>
                <a href="#quy-trinh-3d" className="hover:text-[#F37021] transition-colors">
                  Quy trình chuyển nhiệt 3D
                </a>
              </li>
              <li>
                <a href="#bao-gia" className="hover:text-[#F37021] transition-colors">
                  Bảng tính báo giá nhanh
                </a>
              </li>
              <li>
                <a href="#an-pham" className="hover:text-[#F37021] transition-colors">
                  Thư viện ấn phẩm & Máy móc
                </a>
              </li>
              <li>
                <a href="#bang-mau" className="hover:text-[#F37021] transition-colors">
                  Bảng màu thương hiệu TNL
                </a>
              </li>
              <li>
                <a href="#dat-in-nhanh" className="hover:text-[#F37021] transition-colors">
                  Gửi file & Đặt in nhanh
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <div className="font-display font-bold text-[#263344] dark:text-white">
              Xưởng sản xuất & Liên hệ
            </div>
            <p className="text-[#475569] dark:text-[#94A3B8]">{STUDIO_CONTACT.address}</p>
            <p className="text-[#475569] dark:text-[#94A3B8]">{STUDIO_CONTACT.hours}</p>
            <div className="pt-1 space-y-1 font-mono-tabular text-xs">
              <div>
                Hotline / Zalo:{' '}
                <a
                  href={STUDIO_CONTACT.hotlineHref}
                  className="font-semibold text-[#F37021] hover:underline"
                >
                  {STUDIO_CONTACT.hotline}
                </a>
              </div>
              <div>
                Email:{' '}
                <a
                  href={`mailto:${STUDIO_CONTACT.email}`}
                  className="text-[#263344] dark:text-[#E2E8F0] hover:text-[#F37021]"
                >
                  {STUDIO_CONTACT.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span>© {new Date().getFullYear()} TNL DESIGN & PRINT. Bản quyền thuộc xưởng in TNL.</span>
          <div className="flex items-center gap-2 font-mono-tabular">
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#00AEEF]" aria-hidden="true" />
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#EC008C]" aria-hidden="true" />
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#FFF200]" aria-hidden="true" />
            <span className="inline-block w-2.5 h-2.5 rounded-xs bg-[#F37021]" aria-hidden="true" />
            <span className="ml-1">CMYK · ICC 99%</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
