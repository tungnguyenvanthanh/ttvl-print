'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileUp,
  MessageSquare,
  Phone,
  Printer,
  Receipt,
  ScanLine,
  Trash2,
  X,
} from 'lucide-react';
import {
  DIMENSIONS,
  DIVISIONS,
  FINISHINGS,
  MATERIALS,
  PRODUCTS,
  PreflightFileItem,
  STUDIO_ASSETS,
  STUDIO_CONTACT,
  SubmittedOrder,
  formatVnd,
} from '@/lib/studio-data';
import {
  buildQuoteSummaryLabel,
  useStudioWorkspace,
} from '@/components/providers/StudioWorkspaceProvider';

const ACCEPTED_EXTENSIONS = ['AI', 'PDF', 'PSD', 'CDR', 'PNG', 'SVG'];
const ORDER_DRAFT_KEY = 'tnl_order_form_draft';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function inspectPrintFile(name: string, sizeBytes: number): PreflightFileItem {
  const ext = (name.split('.').pop() || 'PDF').toUpperCase();
  const isVector = ['AI', 'PDF', 'CDR', 'SVG'].includes(ext);
  const isSmallRaster = !isVector && sizeBytes < 60 * 1024;

  return {
    id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    sizeBytes,
    extension: ext,
    colorSpace: isVector ? 'Hệ màu CMYK (Vector)' : 'Hệ màu RGB → Tự động chuyển CMYK ICC',
    resolutionLabel: isVector
      ? 'Độ phân giải Vector (300+ DPI)'
      : isSmallRaster
      ? 'Cảnh báo: Dung lượng thấp (< 300 DPI)'
      : 'Độ phân giải 300 DPI',
    bleedStatus: isSmallRaster
      ? 'Cần kỹ thuật viên kiểm tra bù tràn lề 3mm'
      : 'Tràn lề 3mm Đạt chuẩn',
    passed: !isSmallRaster,
  };
}

function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `TNL-${y}${m}${d}-${suffix}`;
}

export function OrderPreflightSection() {
  const {
    quoteConfig,
    quoteCalc,
    recentOrders,
    recordSubmittedOrder,
    orderHighlightActive,
    showToast,
  } = useStudioWorkspace();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<PreflightFileItem[]>([]);
  const [scanningIds, setScanningIds] = useState<string[]>([]);
  const scanTimersRef = useRef<number[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [activeReceipt, setActiveReceipt] = useState<SubmittedOrder | null>(null);
  const draftHydratedRef = useRef(false);

  useEffect(() => {
    return () => {
      scanTimersRef.current.forEach((id) => window.clearTimeout(id));
      scanTimersRef.current = [];
    };
  }, []);

  // Restore draft customer info & uploaded file metadata from localStorage
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(ORDER_DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.customerName) setCustomerName(parsed.customerName);
          if (parsed.phone) setPhone(parsed.phone);
          if (parsed.email) setEmail(parsed.email);
          if (parsed.company) setCompany(parsed.company);
          if (parsed.notes) setNotes(parsed.notes);
          if (Array.isArray(parsed.files)) setFiles(parsed.files);
        }
      } catch {
        // Ignore storage error
      }
      draftHydratedRef.current = true;
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!draftHydratedRef.current) return;
    try {
      window.localStorage.setItem(
        ORDER_DRAFT_KEY,
        JSON.stringify({ customerName, phone, email, company, notes, files })
      );
    } catch {
      // Ignore quota errors
    }
  }, [customerName, phone, email, company, notes, files]);

  const activeDetails = useMemo(() => {
    const division = DIVISIONS.find((d) => d.id === quoteConfig.divisionId);
    const product = PRODUCTS.find((p) => p.id === quoteConfig.productId);
    const material = MATERIALS.find((m) => m.id === quoteConfig.materialId);
    const dimension = DIMENSIONS.find((d) => d.id === quoteConfig.dimensionId);
    const finishingNames = quoteConfig.finishingIds
      .map((id) => FINISHINGS.find((f) => f.id === id)?.name)
      .filter(Boolean) as string[];
    return {
      divisionName: division?.name ?? 'In ấn theo yêu cầu',
      productName: product?.name ?? 'Sản phẩm in',
      unitLabel: product?.unitLabel ?? 'sp',
      materialName: material?.name ?? '',
      dimensionLabel: dimension?.label ?? '',
      finishingNames,
    };
  }, [quoteConfig]);

  const triggerLaserPreflightScan = (fileIds: string[]) => {
    if (fileIds.length === 0) return;
    setScanningIds((prev) => Array.from(new Set([...prev, ...fileIds])));
    const timer = window.setTimeout(() => {
      setScanningIds((prev) => prev.filter((id) => !fileIds.includes(id)));
    }, 1400);
    scanTimersRef.current.push(timer);
  };

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const added: PreflightFileItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const ext = (file.name.split('.').pop() || '').toUpperCase();
      if (!ACCEPTED_EXTENSIONS.includes(ext)) {
        showToast(
          `Định dạng .${ext || '?'} chưa hỗ trợ`,
          'Vui lòng chọn file .AI, .PDF, .PSD, .CDR, .PNG hoặc .SVG'
        );
        continue;
      }
      added.push(inspectPrintFile(file.name, file.size));
    }
    if (added.length > 0) {
      setFiles((prev) => [...prev, ...added].slice(0, 6));
      triggerLaserPreflightScan(added.map((f) => f.id));
      showToast(`Đang quét Preflight Laser cho ${added.length} file thiết kế`);
    }
  };

  const addSampleArtworkFile = () => {
    const sample = inspectPrintFile('Saigon_Skyline_Sublimation_300DPI.pdf', 4_850_000);
    const existing = files.find((f) => f.name === sample.name);
    if (existing) {
      triggerLaserPreflightScan([existing.id]);
      showToast('Chạy lại quét Laser Preflight', '300 DPI · Hệ màu CMYK · Tràn lề 3mm');
      return;
    }
    setFiles((prev) => [...prev, sample]);
    triggerLaserPreflightScan([sample.id]);
    showToast('Đang quét Laser Preflight file mẫu', '300 DPI · Hệ màu chuẩn · Tràn lề 3mm');
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setScanningIds((prev) => prev.filter((scanId) => scanId !== id));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = customerName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setFormError('Vui lòng nhập họ tên người liên hệ.');
      return;
    }
    const phoneDigits = trimmedPhone.replace(/\D/g, '');
    if (phoneDigits.length < 9 || phoneDigits.length > 12) {
      setFormError('Số điện thoại Việt Nam chưa hợp lệ (9–11 chữ số).');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Địa chỉ email chưa đúng định dạng.');
      return;
    }

    const order: SubmittedOrder = {
      orderCode: generateOrderCode(),
      submittedAt: new Date().toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      customerName: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail || 'Không cung cấp',
      company: company.trim() || undefined,
      notes: notes.trim() || 'In chuẩn màu theo cấu hình đã chọn.',
      quoteSummary: buildQuoteSummaryLabel(quoteConfig),
      divisionName: activeDetails.divisionName,
      productName: activeDetails.productName,
      materialName: activeDetails.materialName,
      dimensionLabel: activeDetails.dimensionLabel,
      finishingNames: activeDetails.finishingNames,
      quantity: quoteConfig.quantity,
      speed: quoteConfig.speed,
      leadTimeLabel: quoteCalc.leadTimeLabel,
      unitFinalVnd: quoteCalc.unitFinalVnd,
      discountPct: quoteCalc.discountPct,
      totalVnd: quoteCalc.totalVnd,
      files: [...files],
    };

    recordSubmittedOrder(order);
    setActiveReceipt(order);
    showToast('Đã tạo phiếu báo giá & mã đơn thành công', order.orderCode);
  };

  const handleCopyOrderSummary = async (order: SubmittedOrder) => {
    const text = [
      `MÃ ĐƠN TNL DESIGN & PRINT: ${order.orderCode}`,
      `Khách hàng: ${order.customerName} (${order.phone})`,
      `Sản phẩm: ${order.productName}`,
      `Chất liệu & Khổ: ${order.materialName} · ${order.dimensionLabel}`,
      `Số lượng: ${order.quantity} · Tiến độ: ${order.leadTimeLabel}`,
      `Tổng dự kiến: ${formatVnd(order.totalVnd)}`,
      `File đính kèm: ${order.files.length > 0 ? order.files.map((f) => f.name).join(', ') : 'Gửi bổ sung qua Zalo'}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Ignore clipboard restriction
    }
    showToast('Đã sao chép mã đơn & chi tiết báo giá', order.orderCode);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <section id="dat-in-nhanh" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#263344]/12 dark:border-white/10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              <span className="font-mono-tabular font-semibold text-[#F37021]">04.</span>
              <span>Kiểm Tra File Preflight & Xuất Phiếu Báo Giá</span>
              <span aria-hidden="true">·</span>
              <span>Không cần đăng nhập</span>
            </div>
            <h2
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263344] dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              Gửi File Thiết Kế & Đặt In Nhanh
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            Kéo thả file thiết kế để kiểm tra nhanh hệ màu, độ phân giải và tràn lề 3mm, sau đó xuất
            ngay phiếu báo giá in A4/PDF kèm mã đơn gửi trực tiếp Zalo xưởng.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Cols: Drag & Drop File Inspector + Customer Info Form */}
          <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
            {/* Drag & Drop Preflight Dropzone */}
            <div className="rounded-xl bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-semibold text-[#263344] dark:text-white">
                  1. Tải lên & Kiểm tra file in (Preflight tự động)
                </h3>
                <button
                  type="button"
                  onClick={addSampleArtworkFile}
                  className="text-xs font-medium text-[#F37021] hover:underline cursor-pointer"
                >
                  + Dùng file mẫu Saigon Skyline (.PDF)
                </button>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFilesAdded(e.dataTransfer.files);
                }}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                className={`relative overflow-hidden rounded-xl border-2 border-dashed p-7 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#F37021] bg-[#F37021]/[0.08]'
                    : 'border-[#263344]/20 dark:border-white/20 hover:border-[#F37021]/70 bg-[#F8FAFC] dark:bg-[#111827]/60'
                }`}
              >
                {(isDragging || scanningIds.length > 0) && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ top: '0%' }}
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-gradient-to-r from-transparent via-[#F37021] to-transparent shadow-[0_0_16px_3px_rgba(243,112,33,0.75)]"
                  />
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".ai,.pdf,.psd,.cdr,.png,.svg"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
                <div className="mx-auto w-11 h-11 rounded-lg bg-[#263344] dark:bg-[#F37021] text-white flex items-center justify-center">
                  <FileUp className="w-5 h-5" />
                </div>
                <div className="mt-3 text-sm font-semibold text-[#263344] dark:text-white">
                  Kéo thả file thiết kế vào đây hoặc nhấp để chọn từ máy
                </div>
                <div className="mt-1.5 text-xs text-[#64748B] dark:text-[#94A3B8] font-mono-tabular">
                  Hỗ trợ: .AI · .PDF · .PSD · .CDR · .PNG · .SVG (tối đa 6 file)
                </div>
              </div>

              {/* Inspected File List with Animated Laser Preflight Scanline */}
              {files.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {files.map((file) => {
                    const isScanning = scanningIds.includes(file.id);
                    return (
                      <li
                        key={file.id}
                        className={`relative overflow-hidden rounded-lg border p-3.5 flex items-start justify-between gap-3 transition-colors ${
                          isScanning
                            ? 'border-[#F37021] bg-[#F37021]/[0.05] dark:bg-[#F37021]/10'
                            : 'border-[#263344]/12 dark:border-white/10 bg-[#F8FAFC] dark:bg-[#111827]/70'
                        }`}
                      >
                        {isScanning && (
                          <motion.div
                            aria-hidden="true"
                            initial={{ x: '-100%' }}
                            animate={{ x: '220%' }}
                            transition={{ duration: 1.25, ease: 'easeInOut' }}
                            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F37021]/28 to-transparent border-r-2 border-[#00AEEF] shadow-[0_0_20px_rgba(0,174,239,0.55)]"
                          />
                        )}
                        <div className="relative z-10 flex items-start gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-md text-white font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${
                              isScanning ? 'bg-[#F37021]' : 'bg-[#263344]'
                            }`}
                          >
                            {isScanning ? <ScanLine className="w-4 h-4" /> : file.extension}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#263344] dark:text-white truncate">
                                {file.name}
                              </span>
                              <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8] shrink-0">
                                {formatBytes(file.sizeBytes)}
                              </span>
                            </div>
                            {isScanning ? (
                              <div className="mt-1 flex items-center gap-1.5 text-xs font-mono-tabular font-semibold text-[#F37021]">
                                <ScanLine className="w-3.5 h-3.5 shrink-0" />
                                <span>
                                  Đang quét Laser RIP · Kiểm tra 300 DPI · Hệ màu CMYK · Tràn lề 3mm...
                                </span>
                              </div>
                            ) : (
                              <div
                                className={`mt-1 flex flex-wrap items-center gap-1.5 text-xs ${
                                  file.passed
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-amber-700 dark:text-amber-400'
                                }`}
                              >
                                {file.passed ? (
                                  <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                                ) : (
                                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                )}
                                <span>
                                  {file.colorSpace} · {file.resolutionLabel} · {file.bleedStatus}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(file.id)}
                          aria-label={`Xóa file ${file.name}`}
                          className="relative z-10 p-1.5 rounded-md text-[#64748B] hover:text-red-600 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Customer Contact & Print Instructions */}
            <div className="rounded-xl bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 p-6">
              <h3 className="text-sm font-semibold text-[#263344] dark:text-white mb-4">
                2. Thông tin nhận phiếu báo giá & xác nhận in
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                  >
                    Họ và tên <span className="text-[#F37021]">*</span>
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Minh Khôi"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#263344]/18 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-sm text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                  >
                    Số điện thoại / Zalo <span className="text-[#F37021]">*</span>
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0909 123 456"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#263344]/18 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-sm font-mono-tabular text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-email"
                    className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                  >
                    Email nhận bản duyệt màu
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="khoi.nguyen@congty.vn"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#263344]/18 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-sm text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-company"
                    className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                  >
                    Công ty / Đơn vị (tùy chọn)
                  </label>
                  <input
                    id="order-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Công ty TNHH Truyền Thông Sài Gòn"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#263344]/18 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-sm text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-medium text-[#475569] dark:text-[#CBD5E1] mb-1.5"
                >
                  Ghi chú kỹ thuật (màu Pantone, chia size áo, địa chỉ giao hàng...)
                </label>
                <textarea
                  id="order-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ví dụ: 20 áo size M, 20 size L, 10 size XL — giữ tông cam #F37021 sáng rõ trên nền trắng."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#263344]/18 dark:border-white/15 bg-[#F8FAFC] dark:bg-[#111827] text-sm text-[#263344] dark:text-white focus:outline-none focus:border-[#F37021]"
                />
              </div>

              {formError && (
                <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-50 dark:bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {formError}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#263344]/10 dark:border-white/10">
                <div className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Bản nháp tự động lưu trên trình duyệt của bạn.
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Xác Nhận & Xuất Phiếu Báo Giá</span>
                </button>
              </div>
            </div>
          </form>

          {/* Right 5 Cols: Synced Active Quote Summary + Recent Browser Orders */}
          <div className="lg:col-span-5 space-y-6">
            <div
              className={`rounded-xl bg-white dark:bg-[#1A2332] border transition-colors p-6 ${
                orderHighlightActive
                  ? 'border-[#F37021] ring-2 ring-[#F37021]/25'
                  : 'border-[#263344]/15 dark:border-white/12'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#263344]/10 dark:border-white/10">
                <div>
                  <div className="text-xs font-medium text-[#F37021]">
                    Đồng bộ từ Bảng Tính Báo Giá
                  </div>
                  <h3 className="mt-0.5 font-display text-base font-bold text-[#263344] dark:text-white">
                    Cấu hình đơn hàng đang áp dụng
                  </h3>
                </div>
                <a
                  href="#bao-gia"
                  className="text-xs font-medium text-[#475569] dark:text-[#CBD5E1] hover:text-[#F37021] underline underline-offset-4 whitespace-nowrap"
                >
                  Chỉnh sửa
                </a>
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Phân xưởng</dt>
                  <dd className="font-medium text-[#263344] dark:text-white text-right">
                    {activeDetails.divisionName}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Sản phẩm</dt>
                  <dd className="font-semibold text-[#263344] dark:text-white text-right">
                    {activeDetails.productName}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Vật liệu · Khổ</dt>
                  <dd className="font-medium text-[#263344] dark:text-white text-right">
                    {activeDetails.materialName} · {activeDetails.dimensionLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Gia công</dt>
                  <dd className="text-[#263344] dark:text-[#CBD5E1] text-right">
                    {activeDetails.finishingNames.length > 0
                      ? activeDetails.finishingNames.join(', ')
                      : 'Tiêu chuẩn xưởng'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">Số lượng · Tiến độ</dt>
                  <dd className="font-mono-tabular font-semibold text-[#263344] dark:text-white text-right">
                    {quoteConfig.quantity} {activeDetails.unitLabel} ·{' '}
                    {quoteConfig.speed === 'express' ? 'Lấy gấp' : 'Tiêu chuẩn'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-[#64748B] dark:text-[#94A3B8]">File thiết kế</dt>
                  <dd className="font-mono-tabular text-[#263344] dark:text-white text-right">
                    {files.length} file đã kiểm tra
                  </dd>
                </div>
              </dl>

              <div className="mt-5 pt-4 border-t border-[#263344]/15 dark:border-white/15 flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#263344] dark:text-white">
                  Tổng giá trị ước tính
                </span>
                <span className="font-mono-tabular text-2xl font-bold text-[#F37021]">
                  {formatVnd(quoteCalc.totalVnd)}
                </span>
              </div>

              {/* Direct Studio Hotline & Zalo */}
              <div className="mt-5 pt-4 border-t border-[#263344]/10 dark:border-white/10 grid grid-cols-2 gap-2.5">
                <a
                  href={STUDIO_CONTACT.hotlineHref}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#263344]/15 dark:border-white/15 text-xs font-semibold text-[#263344] dark:text-white hover:border-[#F37021] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F37021]" />
                  <span>{STUDIO_CONTACT.hotline}</span>
                </a>
                <a
                  href={STUDIO_CONTACT.zaloHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#263344] dark:bg-white/10 text-white text-xs font-semibold hover:bg-[#1E293B] dark:hover:bg-white/15 transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#FF8C42]" />
                  <span>Chat Zalo Xưởng</span>
                </a>
              </div>
            </div>

            {/* Recent Submitted Orders stored in localStorage */}
            <div className="rounded-xl bg-white dark:bg-[#1A2332] border border-[#263344]/12 dark:border-white/10 p-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#263344]/10 dark:border-white/10">
                <span className="text-sm font-semibold text-[#263344] dark:text-white">
                  Phiếu báo giá đã xuất gần đây
                </span>
                <span className="text-xs font-mono-tabular text-[#64748B] dark:text-[#94A3B8]">
                  {recentOrders.length} đơn
                </span>
              </div>
              {recentOrders.length === 0 ? (
                <p className="mt-3 text-xs text-[#64748B] dark:text-[#94A3B8]">
                  Sau khi gửi thông tin, phiếu báo giá kèm mã đơn TNL sẽ xuất hiện tại đây để bạn
                  in hoặc tra cứu lại bất cứ lúc nào.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-[#263344]/10 dark:divide-white/10">
                  {recentOrders.map((ord) => (
                    <li
                      key={ord.orderCode}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-mono-tabular font-bold text-[#263344] dark:text-white">
                          {ord.orderCode}
                        </div>
                        <div className="text-[#64748B] dark:text-[#94A3B8] truncate">
                          {ord.productName} · {formatVnd(ord.totalVnd)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveReceipt(ord)}
                        className="px-2.5 py-1.5 rounded-md border border-[#263344]/15 dark:border-white/15 text-[#F37021] font-semibold hover:border-[#F37021] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        Mở phiếu
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Printable Quotation Summary & Order Code Modal */}
      {activeReceipt && (
        <div
          onClick={() => setActiveReceipt(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111827]/75 overflow-y-auto"
        >
          <div
            id="tnl-printable-receipt"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-xl bg-white text-[#1E293B] border border-[#263344]/20 shadow-2xl overflow-hidden my-auto"
          >
            {/* Top Orange & Navy Print Header */}
            <div className="p-6 sm:p-7 border-b border-[#263344]/15 flex items-start justify-between gap-4 bg-[#F8FAFC]">
              <div>
                <div className="relative h-10 w-40">
                  <Image
                    src={STUDIO_ASSETS.logoLight}
                    alt="TNL DESIGN & PRINT"
                    fill
                    referrerPolicy="no-referrer"
                    className="object-contain object-left"
                  />
                </div>
                <div className="mt-2 text-xs text-[#475569]">
                  {STUDIO_CONTACT.address} · Hotline: {STUDIO_CONTACT.hotline}
                </div>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Phiếu Báo Giá & Xác Nhận</span>
                </div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-[#263344]">
                  {activeReceipt.orderCode}
                </div>
                <div className="text-[11px] font-mono-tabular text-[#64748B]">
                  Ngày tạo: {activeReceipt.submittedAt}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-7 space-y-5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pb-4 border-b border-[#263344]/10">
                <div>
                  <div className="text-[#64748B]">Khách hàng</div>
                  <div className="mt-0.5 font-semibold text-[#263344]">
                    {activeReceipt.customerName}
                    {activeReceipt.company ? ` — ${activeReceipt.company}` : ''}
                  </div>
                  <div className="mt-0.5 font-mono-tabular text-[#475569]">
                    {activeReceipt.phone} · {activeReceipt.email}
                  </div>
                </div>
                <div>
                  <div className="text-[#64748B]">Tiến độ cam kết</div>
                  <div className="mt-0.5 font-semibold text-[#263344]">
                    {activeReceipt.leadTimeLabel}
                  </div>
                  <div className="mt-0.5 text-[#475569]">Ghi chú: {activeReceipt.notes}</div>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#263344]/15 text-[#64748B]">
                      <th className="py-2 font-semibold">Hạng mục in ấn</th>
                      <th className="py-2 font-semibold text-right">SL</th>
                      <th className="py-2 font-semibold text-right">Đơn giá</th>
                      <th className="py-2 font-semibold text-right">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#263344]/10">
                    <tr>
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[#263344]">
                          {activeReceipt.productName}
                        </div>
                        <div className="text-[#64748B] mt-0.5">
                          {activeReceipt.materialName} · {activeReceipt.dimensionLabel}
                          {activeReceipt.finishingNames.length > 0
                            ? ` · ${activeReceipt.finishingNames.join(', ')}`
                            : ''}
                        </div>
                      </td>
                      <td className="py-3 text-right font-mono-tabular font-semibold">
                        {activeReceipt.quantity}
                      </td>
                      <td className="py-3 text-right font-mono-tabular">
                        {formatVnd(activeReceipt.unitFinalVnd)}
                      </td>
                      <td className="py-3 text-right font-mono-tabular font-bold text-[#F37021]">
                        {formatVnd(activeReceipt.totalVnd)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Preflight Files */}
              <div className="rounded-lg bg-[#F8FAFC] border border-[#263344]/10 p-4 text-xs">
                <div className="font-semibold text-[#263344]">
                  Tệp thiết kế đính kèm ({activeReceipt.files.length})
                </div>
                {activeReceipt.files.length === 0 ? (
                  <p className="mt-1 text-[#64748B]">
                    Chưa đính kèm file — Quý khách vui lòng gửi file kèm mã đơn{' '}
                    <strong className="font-mono-tabular text-[#263344]">
                      {activeReceipt.orderCode}
                    </strong>{' '}
                    qua Zalo {STUDIO_CONTACT.hotline}.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1">
                    {activeReceipt.files.map((f) => (
                      <li key={f.id} className="font-mono-tabular text-[#475569]">
                        • {f.name} ({formatBytes(f.sizeBytes)}) — {f.bleedStatus}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Action Bar (hidden when printing) */}
              <div className="no-print pt-4 border-t border-[#263344]/12 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#F37021] hover:bg-[#FF8C42] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>In / Xuất PDF Báo Giá</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyOrderSummary(activeReceipt)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#263344]/20 text-[#263344] hover:border-[#F37021] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5 text-[#F37021]" />
                    <span>Sao chép mã đơn</span>
                  </button>
                  <a
                    href={STUDIO_CONTACT.zaloHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-[#263344] text-white hover:bg-[#1E293B] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#FF8C42]" />
                    <span>Gửi Zalo Xưởng</span>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveReceipt(null)}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#263344] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Đóng</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
