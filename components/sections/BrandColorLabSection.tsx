'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowLeftRight, Check, CheckCircle2, Copy, XCircle } from 'lucide-react';
import {
  BRAND_COLOR_TOKENS,
  BrandColorToken,
  STUDIO_ASSETS,
  computeContrastRatio,
} from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';

const CONTRAST_PRESETS = [
  { label: 'Navy trên Giấy Sáng', fg: '#263344', bg: '#F8FAFC' },
  { label: 'Trắng trên Midnight', fg: '#FFFFFF', bg: '#111827' },
  { label: 'Cam TNL trên Midnight', fg: '#F37021', bg: '#111827' },
  { label: 'Trắng trên Deep Navy', fg: '#FFFFFF', bg: '#263344' },
  { label: 'Cam TNL trên Trắng', fg: '#F37021', bg: '#FFFFFF' },
];

export function BrandColorLabSection() {
  const { showToast } = useStudioWorkspace();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [fgHex, setFgHex] = useState('#263344');
  const [bgHex, setBgHex] = useState('#F8FAFC');

  const brandTokens = useMemo(
    () => BRAND_COLOR_TOKENS.filter((t) => t.group === 'brand'),
    []
  );
  const cmykTokens = useMemo(
    () => BRAND_COLOR_TOKENS.filter((t) => t.group === 'cmyk'),
    []
  );

  const ratio = useMemo(() => computeContrastRatio(fgHex, bgHex), [fgHex, bgHex]);
  const passAANormal = ratio >= 4.5;
  const passAALarge = ratio >= 3.0;
  const passAAA = ratio >= 7.0;

  const copyValue = async (token: BrandColorToken, format: 'HEX' | 'RGB' | 'CMYK') => {
    const val =
      format === 'HEX'
        ? token.hex
        : format === 'RGB'
        ? `rgb(${token.rgb})`
        : `cmyk(${token.cmyk})`;
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      // Fallback if clipboard API blocked in sandbox
    }
    const key = `${token.id}-${format}`;
    setCopiedKey(key);
    showToast(`Đã sao chép ${format} · ${token.name}`, val);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  const renderSwatchCard = (token: BrandColorToken) => {
    const isLightSwatch = token.hex === '#FFFFFF' || token.hex === '#F8FAFC' || token.hex === '#FFF200';
    return (
      <div
        key={token.id}
        className="rounded-xl overflow-hidden bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 flex flex-col"
      >
        <div
          className={`h-24 p-4 flex items-end justify-between ${
            isLightSwatch ? 'border-b border-[#263344]/10' : ''
          }`}
          style={{ backgroundColor: token.hex }}
        >
          <span
            className={`font-mono-tabular text-xs font-bold tracking-tight ${
              isLightSwatch ? 'text-[#263344]' : 'text-white'
            }`}
          >
            {token.hex}
          </span>
          <button
            type="button"
            onClick={() => copyValue(token, 'HEX')}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${
              isLightSwatch
                ? 'bg-[#263344]/10 text-[#263344] hover:bg-[#263344]/20'
                : 'bg-black/25 text-white hover:bg-black/40'
            }`}
          >
            {copiedKey === `${token.id}-HEX` ? (
              <>
                <Check className="w-3 h-3" />
                <span>Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>HEX</span>
              </>
            )}
          </button>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-[#263344] dark:text-white">
              {token.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">{token.role}</p>
            <p className="mt-2 text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {token.usage}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-[#263344]/10 dark:border-white/10 space-y-1.5 text-[11px] font-mono-tabular">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-[#94A3B8]">RGB</span>
              <button
                type="button"
                onClick={() => copyValue(token, 'RGB')}
                className="text-[#263344] dark:text-[#E2E8F0] hover:text-[#F37021] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{token.rgb}</span>
                {copiedKey === `${token.id}-RGB` ? (
                  <Check className="w-3 h-3 text-[#F37021]" />
                ) : (
                  <Copy className="w-3 h-3 opacity-60" />
                )}
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#64748B] dark:text-[#94A3B8]">CMYK</span>
              <button
                type="button"
                onClick={() => copyValue(token, 'CMYK')}
                className="text-[#263344] dark:text-[#E2E8F0] hover:text-[#F37021] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{token.cmyk}</span>
                {copiedKey === `${token.id}-CMYK` ? (
                  <Check className="w-3 h-3 text-[#F37021]" />
                ) : (
                  <Copy className="w-3 h-3 opacity-60" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="bang-mau"
      className="relative py-20 sm:py-24 border-b border-[#263344]/12 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#263344]/12 dark:border-white/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-[#F37021]">03.</span>
              <span>Hệ Thống Màu Chuẩn & Quản Trị In Ấn</span>
              <span aria-hidden="true">·</span>
              <span>HEX · RGB · CMYK · WCAG 2.1</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263344] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Bảng Màu Chuẩn Thương Hiệu TNL & Kiểm Tra Tương Phản
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Trích xuất chính xác từ bộ nhận diện TNL DESIGN & PRINT kết hợp 4 kênh mực chuyển nhiệt
            CMYK — nhấp bất kỳ mã màu nào để sao chép nhanh vào Illustrator, Photoshop hoặc Figma.
          </p>
        </div>

        {/* Official Light & Dark Logo Polarity Showcase */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white border border-[#263344]/15 p-6 sm:p-8 flex flex-col justify-between min-h-[180px]">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>Phiên bản Nền Sáng (Light Mode)</span>
              <span className="font-mono-tabular">#F37021 · #263344</span>
            </div>
            <div className="relative h-16 sm:h-20 w-60 my-5">
              <Image
                src={STUDIO_ASSETS.logoLight}
                alt="Logo TNL DESIGN & PRINT phiên bản Sáng"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left"
              />
            </div>
            <div className="text-xs text-[#475569]">
              Dùng trên nền giấy trắng `#FFFFFF`, bề mặt `#F8FAFC` và danh thiếp sáng màu.
            </div>
          </div>

          <div className="rounded-xl bg-[#111827] border border-white/12 p-6 sm:p-8 flex flex-col justify-between min-h-[180px]">
            <div className="flex items-center justify-between text-xs text-[#94A3B8]">
              <span>Phiên bản Nền Tối (Dark Mode)</span>
              <span className="font-mono-tabular">#F37021 · #FFFFFF</span>
            </div>
            <div className="relative h-16 sm:h-20 w-60 my-5">
              <Image
                src={STUDIO_ASSETS.logoDark}
                alt="Logo TNL DESIGN & PRINT phiên bản Tối"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left"
              />
            </div>
            <div className="text-xs text-[#CBD5E1]">
              Dùng trên hộp cứng `#263344`, giao diện tối `#111827` và bảng hiệu showroom.
            </div>
          </div>
        </div>

        {/* Core Brand Palette Grid */}
        <div className="mt-10">
          <h3 className="text-sm font-semibold text-[#263344] dark:text-white mb-4">
            Màu Nhận Diện Cốt Lõi (Brand Tokens)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {brandTokens.map(renderSwatchCard)}
          </div>
        </div>

        {/* CMYK Sublimation Ink Tokens */}
        <div className="mt-10">
          <h3 className="text-sm font-semibold text-[#263344] dark:text-white mb-4">
            Hệ Mực In Chuyển Nhiệt Epson UltraChrome DS (CMYK)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {cmykTokens.map(renderSwatchCard)}
          </div>
        </div>

        {/* Live WCAG AA / AAA Contrast Checker */}
        <div className="mt-12 rounded-xl bg-white dark:bg-[#1A2332] border border-[#263344]/15 dark:border-white/12 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#263344]/10 dark:border-white/10">
            <div>
              <h3 className="font-display text-xl font-bold text-[#263344] dark:text-white">
                Công Cụ Kiểm Tra Tương Phản Trực Tiếp (WCAG 2.1 AA / AAA)
              </h3>
              <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
                Thử nghiệm cặp màu chữ và nền bề mặt Sáng/Tối để đảm bảo khả năng đọc chuẩn in ấn &
                giao diện số.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {CONTRAST_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setFgHex(preset.fg);
                    setBgHex(preset.bg);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#263344]/12 dark:border-white/12 text-xs font-medium text-[#263344] dark:text-[#E2E8F0] hover:border-[#F37021] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Selectors */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#263344] dark:text-white mb-2">
                  <span>Màu Chữ / Biểu Tượng (Foreground)</span>
                  <span className="font-mono-tabular text-[#F37021]">{fgHex}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BRAND_COLOR_TOKENS.map((t) => (
                    <button
                      key={`fg-${t.id}`}
                      type="button"
                      title={t.name}
                      onClick={() => setFgHex(t.hex)}
                      className={`w-9 h-9 rounded-lg border-2 transition-transform cursor-pointer ${
                        fgHex === t.hex
                          ? 'border-[#F37021] scale-110'
                          : 'border-[#263344]/20 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: t.hex }}
                      aria-label={`Chọn màu chữ ${t.name}`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const prevFg = fgHex;
                    setFgHex(bgHex);
                    setBgHex(prevFg);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#263344]/15 dark:border-white/15 text-xs font-medium text-[#263344] dark:text-white hover:border-[#F37021] cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5 text-[#F37021]" />
                  <span>Đảo màu Chữ / Nền</span>
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#263344] dark:text-white mb-2">
                  <span>Màu Nền Bề Mặt (Background)</span>
                  <span className="font-mono-tabular text-[#F37021]">{bgHex}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {BRAND_COLOR_TOKENS.map((t) => (
                    <button
                      key={`bg-${t.id}`}
                      type="button"
                      title={t.name}
                      onClick={() => setBgHex(t.hex)}
                      className={`w-9 h-9 rounded-lg border-2 transition-transform cursor-pointer ${
                        bgHex === t.hex
                          ? 'border-[#F37021] scale-110'
                          : 'border-[#263344]/20 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: t.hex }}
                      aria-label={`Chọn màu nền ${t.name}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Live Preview & WCAG Scores */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className="rounded-xl p-6 sm:p-7 border border-[#263344]/15 transition-colors"
                style={{ backgroundColor: bgHex, color: fgHex }}
              >
                <div className="text-xs font-mono-tabular opacity-80">
                  XEM TRƯỚC THỰC TẾ · {fgHex} trên {bgHex}
                </div>
                <div className="mt-2 font-display text-2xl font-bold tracking-tight">
                  TNL DESIGN & PRINT — Chuẩn Sắc In Ấn Chuyên Nghiệp
                </div>
                <p className="mt-2 text-sm leading-relaxed opacity-90">
                  Mỗi bản in xuất xưởng đều được cân chỉnh profile ICC từ màn hình thiết kế đến hệ
                  mực Epson UltraChrome DS, đảm bảo độ sắc nét cao nhất trên mọi chất liệu.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg border border-[#263344]/12 dark:border-white/10 p-3.5 bg-[#F8FAFC] dark:bg-[#111827]">
                  <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">Tỷ lệ tương phản</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-[#263344] dark:text-white">
                    {ratio.toFixed(2)} : 1
                  </div>
                </div>

                {[
                  { label: 'WCAG AA Chữ thường (≥4.5)', ok: passAANormal },
                  { label: 'WCAG AA Chữ lớn (≥3.0)', ok: passAALarge },
                  { label: 'WCAG AAA Chuẩn cao (≥7.0)', ok: passAAA },
                ].map((check) => (
                  <div
                    key={check.label}
                    className="rounded-lg border border-[#263344]/12 dark:border-white/10 p-3.5 bg-[#F8FAFC] dark:bg-[#111827]"
                  >
                    <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {check.label}
                    </div>
                    <div
                      className={`mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold ${
                        check.ok
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {check.ok ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{check.ok ? 'Đạt chuẩn' : 'Chưa đạt'}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
