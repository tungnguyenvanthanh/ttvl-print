'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useSpring } from 'motion/react';
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  Clock,
  History,
  RotateCcw,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  BULK_TIERS,
  DIMENSIONS,
  DIVISIONS,
  DivisionId,
  FINISHINGS,
  MATERIALS,
  PRODUCTS,
  formatVnd,
} from '@/lib/studio-data';
import { useStudioWorkspace } from '@/components/providers/StudioWorkspaceProvider';
import { QuoteProductVisualizer } from '@/components/sections/QuoteProductVisualizer';

function RollingVndPrice({
  value,
  className = '',
}: {
  value: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const spanRef = useRef<HTMLSpanElement>(null);
  const springValue = useSpring(value, {
    stiffness: 130,
    damping: 22,
    mass: 0.45,
  });

  useEffect(() => {
    if (prefersReducedMotion) {
      if (spanRef.current) {
        spanRef.current.textContent = formatVnd(value);
      }
      return;
    }
    springValue.set(value);
  }, [value, springValue, prefersReducedMotion]);

  useMotionValueEvent(springValue, 'change', (latest) => {
    if (spanRef.current) {
      spanRef.current.textContent = formatVnd(latest);
    }
  });

  return (
    <span ref={spanRef} className={className}>
      {formatVnd(value)}
    </span>
  );
}

export function QuoteCalculatorSection() {
  const {
    quoteConfig,
    quoteCalc,
    setQuoteConfig,
    quoteHistory,
    saveCurrentQuote,
    loadQuoteFromHistory,
    deleteQuoteFromHistory,
    sendActiveQuoteToOrder,
    tryMugPresetIn3D,
    showToast,
  } = useStudioWorkspace();

  const divisionProducts = useMemo(
    () => PRODUCTS.filter((p) => p.divisionId === quoteConfig.divisionId),
    [quoteConfig.divisionId]
  );

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === quoteConfig.productId) ?? divisionProducts[0] ?? PRODUCTS[0],
    [quoteConfig.productId, divisionProducts]
  );

  const availableMaterials = useMemo(
    () => MATERIALS.filter((m) => activeProduct.allowedMaterials.includes(m.id)),
    [activeProduct]
  );

  const availableDimensions = useMemo(
    () => DIMENSIONS.filter((d) => activeProduct.allowedDimensions.includes(d.id)),
    [activeProduct]
  );

  const handleDivisionChange = (divisionId: DivisionId) => {
    const firstProduct = PRODUCTS.find((p) => p.divisionId === divisionId) ?? PRODUCTS[0];
    setQuoteConfig((prev) => ({
      ...prev,
      divisionId,
      productId: firstProduct.id,
      materialId: firstProduct.defaultMaterialId,
      dimensionId: firstProduct.defaultDimensionId,
    }));
  };

  const handleProductChange = (productId: string) => {
    const prod = PRODUCTS.find((p) => p.id === productId);
    if (!prod) return;
    setQuoteConfig((prev) => ({
      ...prev,
      productId: prod.id,
      materialId: prod.allowedMaterials.includes(prev.materialId)
        ? prev.materialId
        : prod.defaultMaterialId,
      dimensionId: prod.allowedDimensions.includes(prev.dimensionId)
        ? prev.dimensionId
        : prod.defaultDimensionId,
    }));
  };

  const toggleFinishing = (finId: string) => {
    setQuoteConfig((prev) => {
      const exists = prev.finishingIds.includes(finId);
      return {
        ...prev,
        finishingIds: exists
          ? prev.finishingIds.filter((id) => id !== finId)
          : [...prev.finishingIds, finId],
      };
    });
  };

  const handleSaveSnapshot = () => {
    const saved = saveCurrentQuote();
    showToast('Đã lưu báo giá vào lịch sử trình duyệt', formatVnd(saved.totalVnd));
  };

  return (
    <section
      id="bao-gia"
      className="relative py-20 sm:py-24 border-b border-[#263344]/12 dark:border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#263344]/12 dark:border-white/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-[#F37021]">01.</span>
              <span>Báo Giá Xưởng Trực Tuyến</span>
              <span aria-hidden="true">·</span>
              <span>Cập nhật VND theo thời gian thực</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263344] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Bảng Tính Báo Giá In Nhanh Thời Gian Thực
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Chọn phân xưởng, chất liệu GSM, khổ in và gia công sau in để nhận dự toán minh bạch kèm
            chiết khấu theo số lượng lớn mà không cần chờ phản hồi.
          </p>
        </div>

        {/* 4 Specialized Division Tabs */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 rounded-xl bg-[#F1F5F9] dark:bg-[#1A2332] border border-[#263344]/10 dark:border-white/10">
          {DIVISIONS.map((div) => {
            const active = quoteConfig.divisionId === div.id;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => handleDivisionChange(div.id)}
                className={`text-left px-4 py-3 rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#263344] text-[#263344] dark:text-white shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#263344] dark:hover:text-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold whitespace-nowrap truncate">
                    {div.shortName}
                  </span>
                  {active && (
                    <span className="h-1.5 w-4 rounded-full bg-[#F37021] shrink-0" aria-hidden="true" />
                  )}
                </div>
                <p className="mt-1 text-xs text-[#64748B] dark:text-[#94A3B8] line-clamp-1">
                  {div.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Main 2-Column Split: Configurator (7 cols) + Live VND Quotation Sheet (5 cols) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Config Controls */}
          <div className="lg:col-span-7 space-y-8 bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 rounded-xl p-6 sm:p-8">
            {/* Step 1: Product */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#263344] dark:text-white">
                  1. Chọn sản phẩm in ấn
                </label>
                <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                  {divisionProducts.length} dòng sản phẩm
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {divisionProducts.map((product) => {
                  const selected = product.id === activeProduct.id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => handleProductChange(product.id)}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                          : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="text-sm font-semibold text-[#263344] dark:text-white">
                        {product.name}
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                        <span>Đơn giá gốc</span>
                        <span className="font-mono-tabular font-semibold text-[#263344] dark:text-[#E2E8F0]">
                          {formatVnd(product.baseUnitVnd)} / {product.unitLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2 & 3: Material GSM & Dimensions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#263344]/10 dark:border-white/10">
              <div>
                <label className="text-sm font-semibold text-[#263344] dark:text-white">
                  2. Chất liệu & Định lượng (GSM)
                </label>
                <div className="mt-3 space-y-2">
                  {availableMaterials.map((mat) => {
                    const selected = mat.id === quoteConfig.materialId;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() =>
                          setQuoteConfig((prev) => ({ ...prev, materialId: mat.id }))
                        }
                        className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                            : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#263344] dark:text-white">
                            {mat.name}
                          </span>
                          <span className="text-xs font-mono-tabular text-[#F37021]">
                            ×{mat.multiplier.toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {mat.spec}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold text-[#263344] dark:text-white">
                  3. Kích thước & Khổ in
                </label>
                <div className="mt-3 space-y-2">
                  {availableDimensions.map((dim) => {
                    const selected = dim.id === quoteConfig.dimensionId;
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() =>
                          setQuoteConfig((prev) => ({ ...prev, dimensionId: dim.id }))
                        }
                        className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                            : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium text-[#263344] dark:text-white font-mono-tabular">
                            {dim.label}
                          </span>
                          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {dim.detail}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Step 4: Finishing Options */}
            <div className="pt-6 border-t border-[#263344]/10 dark:border-white/10">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-[#263344] dark:text-white">
                  4. Gia công hoàn thiện (tùy chọn nhiều mục)
                </label>
                <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                  Đã chọn {quoteConfig.finishingIds.length}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FINISHINGS.map((fin) => {
                  const checked = quoteConfig.finishingIds.includes(fin.id);
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => toggleFinishing(fin.id)}
                      className={`flex items-start justify-between gap-3 text-left px-3.5 py-3 rounded-lg border transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#F37021] bg-[#F37021]/[0.06] dark:bg-[#F37021]/12'
                          : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-[#263344] dark:text-white">
                          {fin.name}
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
                          {fin.note} ·{' '}
                          <span className="font-mono-tabular">
                            +{formatVnd(fin.surchargePerUnitVnd)}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border ${
                          checked
                            ? 'bg-[#F37021] border-[#F37021] text-white'
                            : 'border-[#94A3B8]/50 bg-transparent'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 5: Quantity Slider + Bulk Tiers */}
            <div className="pt-6 border-t border-[#263344]/10 dark:border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="quote-quantity-input"
                  className="text-sm font-semibold text-[#263344] dark:text-white"
                >
                  5. Số lượng đặt in ({activeProduct.unitLabel})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="quote-quantity-input"
                    type="number"
                    min={1}
                    max={2000}
                    value={quoteConfig.quantity}
                    onChange={(e) => {
                      const val = Math.max(1, Math.min(2000, Number(e.target.value) || 1));
                      setQuoteConfig((prev) => ({ ...prev, quantity: val }));
                    }}
                    className="w-24 px-3 py-1.5 rounded-lg border border-[#263344]/20 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-right font-mono-tabular text-sm font-semibold text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                  />
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {activeProduct.unitLabel}
                  </span>
                </div>
              </div>

              <input
                type="range"
                min={1}
                max={600}
                value={Math.min(600, quoteConfig.quantity)}
                onChange={(e) =>
                  setQuoteConfig((prev) => ({ ...prev, quantity: Number(e.target.value) }))
                }
                aria-label="Thanh trượt số lượng đặt in"
                className="mt-4 w-full accent-[#F37021] cursor-pointer"
              />

              <div className="mt-3 grid grid-cols-5 gap-2">
                {BULK_TIERS.map((tier) => {
                  const isActive =
                    tier.qty === 500
                      ? quoteConfig.quantity >= 500
                      : quoteConfig.quantity === tier.qty;
                  return (
                    <button
                      key={tier.qty}
                      type="button"
                      onClick={() =>
                        setQuoteConfig((prev) => ({ ...prev, quantity: tier.qty }))
                      }
                      className={`py-2 px-2 rounded-lg border text-center transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#263344] dark:bg-[#F37021] text-white border-transparent'
                          : 'border-[#263344]/12 dark:border-white/10 text-[#475569] dark:text-[#CBD5E1] hover:border-[#F37021]'
                      }`}
                    >
                      <div className="font-mono-tabular text-xs font-semibold">{tier.label}</div>
                      <div
                        className={`text-[11px] font-mono-tabular mt-0.5 ${
                          isActive ? 'text-[#FF8C42] dark:text-white/90' : 'text-[#F37021]'
                        }`}
                      >
                        {tier.discountPct > 0 ? `-${tier.discountPct}%` : 'Lẻ'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 6: Production Speed */}
            <div className="pt-6 border-t border-[#263344]/10 dark:border-white/10">
              <label className="text-sm font-semibold text-[#263344] dark:text-white">
                6. Tiến độ sản xuất
              </label>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setQuoteConfig((prev) => ({ ...prev, speed: 'standard' }))}
                  className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                    quoteConfig.speed === 'standard'
                      ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                      : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30'
                  }`}
                >
                  <Clock className="w-4 h-4 text-[#263344] dark:text-[#94A3B8] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#263344] dark:text-white">
                      Tiêu chuẩn (24–48 giờ)
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      Giá xưởng tối ưu · Không phụ phí
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setQuoteConfig((prev) => ({ ...prev, speed: 'express' }))}
                  className={`flex items-start gap-3 p-4 rounded-lg border text-left transition-colors cursor-pointer ${
                    quoteConfig.speed === 'express'
                      ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                      : 'border-[#263344]/12 dark:border-white/10 hover:border-[#263344]/30'
                  }`}
                >
                  <Zap className="w-4 h-4 text-[#F37021] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#263344] dark:text-white">
                      Lấy gấp trong ngày (+35%)
                    </div>
                    <div className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                      Ưu tiên xếp máy Epson & ép nhiệt lấy ngay 4–8 giờ
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Live 3D Visualizer, VND Breakdown & Saved Quote History */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="bg-white dark:bg-[#1A2332] border border-[#263344]/15 dark:border-white/12 rounded-xl overflow-hidden shadow-lg shadow-[#263344]/5 dark:shadow-black/30">
              {/* Top CMYK Architectural Registration Strip */}
              <div className="h-1 w-full flex" aria-hidden="true">
                <span className="flex-1 bg-[#00AEEF]" />
                <span className="flex-1 bg-[#EC008C]" />
                <span className="flex-1 bg-[#FFF200]" />
                <span className="flex-1 bg-[#F37021]" />
              </div>

              {/* Interactive Live 3D/2.5D Product Visualizer */}
              <QuoteProductVisualizer
                config={quoteConfig}
                productName={activeProduct.name}
                unitLabel={activeProduct.unitLabel}
                onInspectMug3D={() =>
                  tryMugPresetIn3D(
                    quoteConfig.materialId === 'ceramic-heart-gloss' ? 'couple' : 'liberation',
                    activeProduct.name
                  )
                }
              />

              <div className="p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                      Dự toán xưởng TNL DESIGN & PRINT
                    </div>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#263344] dark:text-white">
                      {activeProduct.name}
                    </h3>
                  </div>
                  {quoteCalc.discountPct > 0 && (
                    <span className="font-mono-tabular text-xs font-bold text-[#F37021] whitespace-nowrap">
                      Tiết kiệm {quoteCalc.discountPct}%
                    </span>
                  )}
                </div>

                <dl className="mt-6 space-y-3 text-sm border-t border-[#263344]/10 dark:border-white/10 pt-5">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">Đơn giá in & vật liệu</dt>
                    <dd className="font-mono-tabular font-medium text-[#263344] dark:text-white">
                      <RollingVndPrice value={quoteCalc.effectiveUnitVnd} />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">Gia công hoàn thiện / sp</dt>
                    <dd className="font-mono-tabular font-medium text-[#263344] dark:text-white">
                      <RollingVndPrice value={quoteCalc.finishingUnitVnd} />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#64748B] dark:text-[#94A3B8]">
                      Tạm tính ({quoteConfig.quantity} {activeProduct.unitLabel})
                    </dt>
                    <dd className="font-mono-tabular font-medium text-[#263344] dark:text-white">
                      <RollingVndPrice value={quoteCalc.subtotalBeforeDiscountVnd} />
                    </dd>
                  </div>

                  {quoteCalc.discountAmountVnd > 0 && (
                    <div className="flex items-center justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                      <dt>Chiết khấu số lượng (-{quoteCalc.discountPct}%)</dt>
                      <dd className="font-mono-tabular font-semibold">
                        −<RollingVndPrice value={quoteCalc.discountAmountVnd} />
                      </dd>
                    </div>
                  )}

                  {quoteCalc.expressSurchargeVnd > 0 && (
                    <div className="flex items-center justify-between gap-4 text-[#F37021]">
                      <dt>Phụ phí ưu tiên lấy gấp (+35%)</dt>
                      <dd className="font-mono-tabular font-semibold">
                        +<RollingVndPrice value={quoteCalc.expressSurchargeVnd} />
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Grand Total with Spring-Animated Rolling Price */}
                <div className="mt-6 pt-5 border-t border-[#263344]/15 dark:border-white/15">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-semibold text-[#263344] dark:text-white">
                      Tổng cộng dự kiến
                    </span>
                    <RollingVndPrice
                      value={quoteCalc.totalVnd}
                      className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#F37021]"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#64748B] dark:text-[#94A3B8]">
                    <span>
                      Đơn giá thực tế:{' '}
                      <strong className="font-mono-tabular text-[#263344] dark:text-[#E2E8F0]">
                        <RollingVndPrice value={quoteCalc.unitFinalVnd} />/{activeProduct.unitLabel}
                      </strong>
                    </span>
                    <span>Chưa bao gồm VAT 8%</span>
                  </div>
                  <div className="mt-2 text-xs text-[#475569] dark:text-[#CBD5E1]">
                    Dự kiến giao hàng: {quoteCalc.leadTimeLabel}
                  </div>
                </div>

                {/* Primary & Secondary Actions */}
                <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={sendActiveQuoteToOrder}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Đặt In Theo Cấu Hình Này</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveSnapshot}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-[#263344]/15 dark:border-white/15 text-[#263344] dark:text-white hover:border-[#F37021] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookmarkPlus className="w-4 h-4 text-[#F37021]" />
                    <span>Lưu nháp</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Saved Quote History (localStorage) */}
            <div className="bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#263344]/10 dark:border-white/10">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#263344] dark:text-white">
                  <History className="w-4 h-4 text-[#F37021]" />
                  <span>Lịch sử báo giá đã lưu</span>
                </div>
                <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                  {quoteHistory.length} mục
                </span>
              </div>

              {quoteHistory.length === 0 ? (
                <p className="mt-3 text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
                  Chưa có báo giá nào được lưu. Nhấn &ldquo;Lưu nháp&rdquo; hoặc &ldquo;Đặt In Theo
                  Cấu Hình Này&rdquo; để so sánh các cấu hình in của bạn ngay trên trình duyệt.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#263344]/10 dark:divide-white/10 max-h-56 overflow-y-auto">
                  {quoteHistory.map((entry) => (
                    <li
                      key={entry.id}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-[#263344] dark:text-white truncate">
                          {entry.summaryLabel}
                        </div>
                        <div className="mt-0.5 text-[#64748B] dark:text-[#94A3B8] font-mono-tabular">
                          {entry.createdAt} ·{' '}
                          <span className="font-semibold text-[#F37021]">
                            {formatVnd(entry.totalVnd)}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => loadQuoteFromHistory(entry)}
                          title="Khôi phục cấu hình"
                          className="p-1.5 rounded-md text-[#475569] dark:text-[#CBD5E1] hover:text-[#F37021] hover:bg-[#F1F5F9] dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteQuoteFromHistory(entry.id)}
                          title="Xóa báo giá"
                          className="p-1.5 rounded-md text-[#64748B] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
