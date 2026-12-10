'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Cpu, Rotate3d, SlidersHorizontal, X } from 'lucide-react';
import {
  DivisionId,
  EquipmentItem,
  MugArtworkPresetId,
  PORTFOLIO_ITEMS,
  PortfolioItem,
  QuoteConfig,
  STUDIO_ASSETS,
  STUDIO_EQUIPMENT,
} from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';
import Tilt3DCard from '@/components/ui/Tilt3DCard';

type FilterTab = 'all' | DivisionId;

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'identity', label: 'Nhận diện & Văn phòng' },
  { id: 'packaging', label: 'Bao bì & Hộp cứng' },
  { id: 'uv-large', label: 'Quảng cáo UV' },
  { id: 'sublimation', label: 'Quà tặng Chuyển nhiệt' },
];

type PreviewKind =
  | PortfolioItem['mockupKind']
  | 'epson-photo'
  | 'heatpress-photo'
  | 'mugpress-photo';

interface SpecModalData {
  title: string;
  categoryLabel: string;
  summary: string;
  specs: PortfolioItem['specs'];
  linkedQuotePreset: QuoteConfig;
  linkedMugPreset?: MugArtworkPresetId;
  previewKind: PreviewKind;
}

function StudioMockupVisual({ kind }: { kind: PreviewKind }) {
  if (kind === 'epson-photo') {
    return (
      <div className="relative w-full h-full bg-[#F1F5F9] dark:bg-[#141D2B] flex items-center justify-center p-4">
        <Image
          src={STUDIO_ASSETS.epsonPrinter}
          alt="Máy in chuyển nhiệt Epson SureColor SC-F530"
          fill
          referrerPolicy="no-referrer"
          className="object-contain p-4 group-hover:scale-[1.04] transition-transform duration-300"
        />
      </div>
    );
  }

  if (kind === 'heatpress-photo') {
    return (
      <div className="relative w-full h-full bg-[#F1F5F9] dark:bg-[#141D2B] flex items-center justify-center p-4">
        <Image
          src={STUDIO_ASSETS.heatPress}
          alt="Máy ép nhiệt phẳng 40x60cm TNL"
          fill
          referrerPolicy="no-referrer"
          className="object-contain p-4 group-hover:scale-[1.04] transition-transform duration-300"
        />
      </div>
    );
  }

  if (kind === 'mugpress-photo') {
    return (
      <div className="relative w-full h-full bg-[#F1F5F9] dark:bg-[#141D2B] flex items-center justify-center p-4">
        <Image
          src={STUDIO_ASSETS.mugPress}
          alt="Máy ép nhiệt ly sứ kỹ thuật số 360 độ TNL"
          fill
          referrerPolicy="no-referrer"
          className="object-contain p-4 group-hover:scale-[1.04] transition-transform duration-300"
        />
      </div>
    );
  }

  if (kind === 'mug-liberation') {
    return (
      <div className="relative w-full h-full bg-[#ECEFF3] dark:bg-[#141D2B] overflow-hidden">
        <Image
          src={STUDIO_ASSETS.mugLiberation}
          alt="Cặp ly sứ kỷ niệm Mừng Đại Lễ Giải Phóng"
          fill
          referrerPolicy="no-referrer"
          className="object-cover group-hover:scale-[1.05] transition-transform duration-500"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111827]/75 via-[#111827]/20 to-transparent px-4 py-2.5 flex items-center justify-between text-[10px] font-mono-tabular text-white">
          <span>LY SỨ 11OZ · ÉP 360°</span>
          <span className="text-[#FF8C42] font-semibold">185°C · 180S</span>
        </div>
      </div>
    );
  }

  if (kind === 'mug-couple') {
    return (
      <div className="relative w-full h-full bg-[#ECEFF3] dark:bg-[#141D2B] overflow-hidden">
        <Image
          src={STUDIO_ASSETS.mugCouple}
          alt="Cặp ly sứ đôi Anh Chiều Bé Điệu"
          fill
          referrerPolicy="no-referrer"
          className="object-cover group-hover:scale-[1.05] transition-transform duration-500"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111827]/75 via-[#111827]/20 to-transparent px-4 py-2.5 flex items-center justify-between text-[10px] font-mono-tabular text-white">
          <span>COUPLE EDITION · 11OZ</span>
          <span className="text-[#FF8C42] font-semibold">MEN BÓNG A+</span>
        </div>
      </div>
    );
  }

  if (kind === 'polo-saigon') {
    return (
      <div className="relative w-full h-full bg-[#E2E8F0] dark:bg-[#152030] overflow-hidden">
        <Image
          src={STUDIO_ASSETS.blankPolo}
          alt="Áo Polo trắng cổ sọc đen đỏ in Sài Gòn Skyline"
          fill
          referrerPolicy="no-referrer"
          className="object-cover group-hover:scale-[1.03] transition-transform duration-500"
        />
        <div className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 w-[39%] aspect-[4/3] overflow-hidden rounded-[2px] mix-blend-multiply opacity-95">
          <Image
            src={STUDIO_ASSETS.saigonArtwork}
            alt="Họa tiết Sài Gòn Skyline in trên áo Polo"
            fill
            referrerPolicy="no-referrer"
            className="object-cover contrast-110 saturate-125"
          />
        </div>
      </div>
    );
  }

  if (kind === 'tote-saigon') {
    return (
      <div className="relative w-full h-full bg-[#ECEAE4] dark:bg-[#1B2433] flex items-center justify-center p-6 overflow-hidden">
        <div className="relative flex flex-col items-center group-hover:-translate-y-1 transition-transform duration-300">
          <div className="w-20 h-10 border-[6px] border-b-0 border-[#D6CEC2] dark:border-[#94A3B8]/60 rounded-t-full -mb-1" />
          <div className="relative w-44 sm:w-48 h-48 sm:h-52 bg-[#F7F4EE] border border-[#D4CBBF] shadow-md rounded-b-md p-3 flex flex-col justify-between">
            <div className="relative w-full h-32 rounded-[2px] overflow-hidden border border-black/5">
              <Image
                src={STUDIO_ASSETS.saigonArtwork}
                alt="Túi Canvas 340gsm in Sài Gòn Skyline"
                fill
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono-tabular text-[#263344]/70 pt-1">
              <span>SAIGON EDITION</span>
              <span className="text-[#F37021] font-semibold">340 GSM</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'metal-bitexco') {
    return (
      <div className="relative w-full h-full bg-[#1E293B] flex items-center justify-center p-6 overflow-hidden">
        <div className="relative w-[86%] aspect-[4/3] rounded-md p-[3px] bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600 shadow-xl group-hover:scale-[1.03] transition-transform duration-300">
          <div className="relative w-full h-full rounded-[4px] overflow-hidden bg-black">
            <Image
              src={STUDIO_ASSETS.saigonArtwork}
              alt="Tranh Nhôm Bitexco & Sông Sài Gòn"
              fill
              referrerPolicy="no-referrer"
              className="object-cover contrast-105 saturate-110"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25 pointer-events-none" />
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'stationery-tnl') {
    return (
      <div className="relative w-full h-full bg-[#F1F5F9] dark:bg-[#172131] flex items-center justify-center p-6 overflow-hidden">
        <div className="relative w-full max-w-[270px] h-44">
          <div className="absolute right-0 top-0 w-44 h-40 rounded-md bg-white border border-[#263344]/15 shadow-sm p-3.5 flex flex-col justify-between group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300">
            <div className="relative h-6 w-24">
              <Image
                src={STUDIO_ASSETS.logoLight}
                alt="TNL Design & Print Letterhead"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left"
              />
            </div>
            <div className="space-y-1.5">
              <div className="h-1.5 w-28 bg-[#263344]/15 rounded-full" />
              <div className="h-1.5 w-20 bg-[#263344]/10 rounded-full" />
              <div className="h-1.5 w-24 bg-[#263344]/10 rounded-full" />
            </div>
            <div className="h-1 w-full bg-[#F37021]" />
          </div>
          <div className="absolute left-0 bottom-0 w-44 h-26 rounded-md bg-[#263344] border border-white/15 shadow-lg p-3.5 flex flex-col justify-between group-hover:-translate-x-1 group-hover:translate-y-1 transition-transform duration-300">
            <div className="relative h-6 w-24">
              <Image
                src={STUDIO_ASSETS.logoDark}
                alt="Danh thiếp ép kim TNL"
                fill
                referrerPolicy="no-referrer"
                className="object-contain object-left"
              />
            </div>
            <div className="flex items-center justify-between text-[9px] font-mono-tabular text-white/75">
              <span>FOIL #F37021</span>
              <span>320 GSM</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'rigid-box-tnl') {
    return (
      <div className="relative w-full h-full bg-[#E8EDF3] dark:bg-[#141D2B] flex items-center justify-center p-6 overflow-hidden">
        <div className="relative w-56 h-36 rounded-lg bg-[#263344] shadow-xl border border-white/10 flex flex-col justify-between p-4 group-hover:scale-[1.04] transition-transform duration-300">
          <div className="flex items-center justify-between">
            <span className="h-1 w-10 bg-[#F37021]" />
            <span className="text-[9px] font-mono-tabular text-white/60">2.5MM RIGID</span>
          </div>
          <div className="relative h-10 w-36 mx-auto">
            <Image
              src={STUDIO_ASSETS.logoDark}
              alt="Hộp cứng nam châm TNL"
              fill
              referrerPolicy="no-referrer"
              className="object-contain"
            />
          </div>
          <div className="h-2.5 -mx-4 -mb-4 rounded-b-lg bg-[#111827] border-t border-[#F37021]/60" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#111827] flex items-center justify-center p-5 overflow-hidden">
      <div className="relative w-full h-full rounded-md overflow-hidden border border-white/15">
        <Image
          src={STUDIO_ASSETS.saigonArtwork}
          alt="Tranh quảng cáo khổ lớn UV 60x90cm"
          fill
          referrerPolicy="no-referrer"
          className="object-cover group-hover:scale-[1.04] transition-transform duration-500"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 flex items-center justify-between text-[10px] font-mono-tabular text-white">
          <span>UV LED 60×90CM · FORMEX 5MM</span>
          <span className="text-[#FF8C42]">1440 DPI</span>
        </div>
      </div>
    </div>
  );
}

export function PortfolioShowcaseSection() {
  const { applyPresetToQuote, tryMugPresetIn3D } = useStudioWorkspace();
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [selectedSpec, setSelectedSpec] = useState<SpecModalData | null>(null);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'all') return PORTFOLIO_ITEMS;
    return PORTFOLIO_ITEMS.filter((item) => item.divisionId === activeFilter);
  }, [activeFilter]);

  const openPortfolioModal = (item: PortfolioItem) => {
    setSelectedSpec({
      title: item.title,
      categoryLabel: item.categoryLabel,
      summary: item.summary,
      specs: item.specs,
      linkedQuotePreset: item.linkedQuotePreset,
      linkedMugPreset: item.linkedMugPreset,
      previewKind: item.mockupKind,
    });
  };

  const openEquipmentModal = (eq: EquipmentItem) => {
    const previewKind: PreviewKind =
      eq.id === 'epson-sc-f530'
        ? 'epson-photo'
        : eq.id === 'mug-press-digital'
          ? 'mugpress-photo'
          : 'heatpress-photo';

    setSelectedSpec({
      title: eq.name,
      categoryLabel: eq.role,
      summary: eq.summary,
      specs: eq.modalSpecs,
      linkedQuotePreset: eq.linkedQuotePreset,
      linkedMugPreset: eq.linkedMugPreset,
      previewKind,
    });
  };

  return (
    <section
      id="an-pham"
      className="relative py-20 sm:py-24 border-b border-[#263344]/12 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#263344]/12 dark:border-white/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-[#F37021]">02.</span>
              <span>Thư Viện Ấn Phẩm & Năng Lực Xưởng</span>
              <span aria-hidden="true">·</span>
              <span>Di chuột xoay 3D · Nhấp để xem thông số</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263344] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Ấn Phẩm Thực Tế & Thiết Bị Xưởng TNL
            </h2>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1A2332] border border-[#263344]/10 dark:border-white/10">
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#263344] dark:bg-[#F37021] text-white'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#263344] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 3D Mouse-Tilt Portfolio Bento Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => {
            const isWide = activeFilter === 'all' && idx === 0;
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.3 }}
                className={isWide ? 'md:col-span-2 lg:col-span-2' : ''}
              >
                <Tilt3DCard maxTilt={7} className="rounded-xl">
                  <article
                    onClick={() => openPortfolioModal(item)}
                    className="group cursor-pointer h-full rounded-xl overflow-hidden bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 hover:border-[#F37021] shadow-sm hover:shadow-xl hover:shadow-[#263344]/10 dark:hover:shadow-black/40 transition-all duration-300 flex flex-col"
                  >
                    <div
                      className={`relative w-full overflow-hidden ${isWide ? 'h-72 sm:h-80' : 'h-60'}`}
                    >
                      <StudioMockupVisual kind={item.mockupKind} />
                    </div>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          <span>{item.categoryLabel}</span>
                          <span className="font-mono-tabular">{item.specs.dpi}</span>
                        </div>
                        <h3 className="mt-2 font-display text-lg font-bold text-[#263344] dark:text-white group-hover:text-[#F37021] transition-colors">
                          {item.title}
                        </h3>
                        <p className="mt-2 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-[#263344]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                        {item.linkedMugPreset ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              tryMugPresetIn3D(item.linkedMugPreset!, item.title);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white font-semibold transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Rotate3d className="w-3.5 h-3.5" />
                            <span>Thử mẫu này trên Ly 3D</span>
                          </button>
                        ) : (
                          <span className="font-mono-tabular text-[#64748B] dark:text-[#94A3B8] truncate">
                            {item.specs.materialGsm}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-[#F37021] whitespace-nowrap shrink-0 ml-auto">
                          <span>Xem thông số</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </article>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>

        {/* Dedicated Equipment Spotlight: Hệ Thống In & Ép Nhiệt Chuyên Dụng */}
        <div className="mt-16 pt-12 border-t border-[#263344]/12 dark:border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                <Cpu className="w-3.5 h-3.5 text-[#F37021]" />
                <span>Công Nghệ & Thiết Bị Xưởng Trực Tiếp</span>
              </div>
              <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#263344] dark:text-white">
                Hệ Thống In & Ép Nhiệt Chuyên Dụng Tại TNL
              </h3>
            </div>
            <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-md">
              Toàn bộ quy trình từ phun mực UltraChrome DS đến ép nhiệt phẳng 200°C và ép ly sứ 360°
              đều vận hành khép kín tại xưởng, kiểm soát sai lệch màu ΔE &lt; 1.8.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {STUDIO_EQUIPMENT.map((eq) => (
              <Tilt3DCard key={eq.id} maxTilt={6.5} className="rounded-xl">
                <div
                  onClick={() => openEquipmentModal(eq)}
                  className="group cursor-pointer h-full rounded-xl overflow-hidden bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 hover:border-[#F37021] shadow-sm hover:shadow-xl hover:shadow-[#263344]/10 dark:hover:shadow-black/40 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-52 bg-[#F1F5F9] dark:bg-[#141D2B] border-b border-[#263344]/8 dark:border-white/8">
                    <Image
                      src={eq.image}
                      alt={eq.name}
                      fill
                      referrerPolicy="no-referrer"
                      className="object-contain p-5 group-hover:scale-[1.06] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-[#F37021] font-medium">{eq.role}</div>
                      <h4 className="mt-1 font-display text-lg font-bold text-[#263344] dark:text-white group-hover:text-[#F37021] transition-colors">
                        {eq.name}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
                        {eq.summary}
                      </p>
                      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 pt-4 border-t border-[#263344]/10 dark:border-white/10">
                        {eq.specs.map((s) => (
                          <div key={s.label}>
                            <dt className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                              {s.label}
                            </dt>
                            <dd className="text-xs font-mono-tabular font-semibold text-[#263344] dark:text-white mt-0.5">
                              {s.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#263344]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      {eq.linkedMugPreset ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            tryMugPresetIn3D(eq.linkedMugPreset!, eq.name);
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Rotate3d className="w-3.5 h-3.5" />
                          <span>Thử trên Ly 3D</span>
                        </button>
                      ) : (
                        <span className="text-[#F37021]">Thông số & báo giá</span>
                      )}
                      <span className="inline-flex items-center gap-1 text-[#F37021] ml-auto">
                        <span>Chi tiết</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              </Tilt3DCard>
            ))}
          </div>
        </div>
      </div>

      {/* Spec Modal */}
      <AnimatePresence>
        {selectedSpec && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSpec(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/75"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-xl overflow-hidden bg-white dark:bg-[#1A2332] border border-[#263344]/20 dark:border-white/15 shadow-2xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-h-[240px]">
                  <StudioMockupVisual kind={selectedSpec.previewKind} />
                </div>

                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-medium text-[#F37021]">
                          {selectedSpec.categoryLabel}
                        </div>
                        <h3 className="mt-1 font-display text-xl font-bold text-[#263344] dark:text-white">
                          {selectedSpec.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedSpec(null)}
                        aria-label="Đóng cửa sổ thông số"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#263344] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-white/10 transition-colors cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <p className="mt-2.5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                      {selectedSpec.summary}
                    </p>

                    <dl className="mt-5 space-y-2.5 text-xs border-t border-[#263344]/10 dark:border-white/10 pt-4">
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#64748B] dark:text-[#94A3B8]">Độ phân giải (DPI)</dt>
                        <dd className="font-mono-tabular font-semibold text-[#263344] dark:text-white text-right">
                          {selectedSpec.specs.dpi}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#64748B] dark:text-[#94A3B8]">Hệ mực in</dt>
                        <dd className="font-medium text-[#263344] dark:text-white text-right">
                          {selectedSpec.specs.inkSystem}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#64748B] dark:text-[#94A3B8]">Vật liệu & GSM</dt>
                        <dd className="font-medium text-[#263344] dark:text-white text-right">
                          {selectedSpec.specs.materialGsm}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#64748B] dark:text-[#94A3B8]">Nhiệt độ / Thời gian</dt>
                        <dd className="font-mono-tabular font-semibold text-[#F37021] text-right">
                          {selectedSpec.specs.pressTemp} · {selectedSpec.specs.pressTime}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-[#64748B] dark:text-[#94A3B8]">Hệ quản lý màu</dt>
                        <dd className="font-mono-tabular text-[#263344] dark:text-[#CBD5E1] text-right">
                          {selectedSpec.specs.colorProfile}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#263344]/10 dark:border-white/10 flex flex-wrap items-center justify-end gap-2">
                    {selectedSpec.linkedMugPreset && (
                      <button
                        type="button"
                        onClick={() => {
                          tryMugPresetIn3D(selectedSpec.linkedMugPreset!, selectedSpec.title);
                          setSelectedSpec(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#F37021] text-[#F37021] hover:bg-[#F37021]/10 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Rotate3d className="w-3.5 h-3.5" />
                        <span>Thử mẫu này trên Ly 3D</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        applyPresetToQuote(selectedSpec.linkedQuotePreset, selectedSpec.title);
                        setSelectedSpec(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Áp dụng vào báo giá</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
