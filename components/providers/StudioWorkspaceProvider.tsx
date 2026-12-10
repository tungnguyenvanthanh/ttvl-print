'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import {
  QuoteConfig,
  QuoteCalculation,
  SavedQuoteEntry,
  SubmittedOrder,
  MugArtworkPresetId,
  PRODUCTS,
  MATERIALS,
  DIMENSIONS,
  calculatePrintQuote,
  formatVnd,
} from '@/lib/studio-data';

const QUOTE_HISTORY_KEY = 'tnl_quote_history';
const ACTIVE_QUOTE_KEY = 'tnl_active_quote';
const RECENT_ORDERS_KEY = 'tnl_recent_orders';

const DEFAULT_QUOTE_CONFIG: QuoteConfig = {
  divisionId: 'sublimation',
  productId: 'polo-sublimation',
  materialId: 'poly-pique',
  dimensionId: 'a3',
  finishingIds: ['heat-2sides'],
  quantity: 50,
  speed: 'standard',
};

export interface ToastNotice {
  id: number;
  message: string;
  detail?: string;
}

interface StudioWorkspaceContextValue {
  quoteConfig: QuoteConfig;
  quoteCalc: QuoteCalculation;
  setQuoteConfig: React.Dispatch<React.SetStateAction<QuoteConfig>>;
  quoteHistory: SavedQuoteEntry[];
  recentOrders: SubmittedOrder[];
  saveCurrentQuote: (customLabel?: string) => SavedQuoteEntry;
  loadQuoteFromHistory: (entry: SavedQuoteEntry) => void;
  deleteQuoteFromHistory: (id: string) => void;
  applyPresetToQuote: (preset: QuoteConfig, sourceTitle: string) => void;
  orderPresetDirectly: (preset: QuoteConfig, sourceTitle: string) => void;
  sendActiveQuoteToOrder: () => void;
  recordSubmittedOrder: (order: SubmittedOrder) => void;
  orderHighlightActive: boolean;
  activeMugPreset: MugArtworkPresetId;
  setActiveMugPreset: (preset: MugArtworkPresetId) => void;
  tryMugPresetIn3D: (preset: MugArtworkPresetId, label: string) => void;
  showToast: (message: string, detail?: string) => void;
  toasts: ToastNotice[];
  dismissToast: (id: number) => void;
}

const StudioWorkspaceContext = createContext<StudioWorkspaceContextValue | null>(null);

export function buildQuoteSummaryLabel(config: QuoteConfig): string {
  const product = PRODUCTS.find((p) => p.id === config.productId);
  const material = MATERIALS.find((m) => m.id === config.materialId);
  const dim = DIMENSIONS.find((d) => d.id === config.dimensionId);
  return `${product?.name ?? 'Ấn phẩm'} · ${material?.name ?? ''} · ${dim?.label ?? ''} × ${config.quantity}`;
}

export function StudioWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [quoteConfig, setQuoteConfig] = useState<QuoteConfig>(DEFAULT_QUOTE_CONFIG);
  const [quoteHistory, setQuoteHistory] = useState<SavedQuoteEntry[]>([]);
  const [recentOrders, setRecentOrders] = useState<SubmittedOrder[]>([]);
  const [orderHighlightActive, setOrderHighlightActive] = useState(false);
  const [activeMugPreset, setActiveMugPreset] = useState<MugArtworkPresetId>('liberation');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const hydratedRef = useRef(false);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const savedActive = window.localStorage.getItem(ACTIVE_QUOTE_KEY);
        if (savedActive) {
          const parsed = JSON.parse(savedActive) as QuoteConfig;
          if (parsed && parsed.productId && parsed.quantity) {
            setQuoteConfig(parsed);
          }
        }
        const savedHistory = window.localStorage.getItem(QUOTE_HISTORY_KEY);
        if (savedHistory) {
          const parsedH = JSON.parse(savedHistory) as SavedQuoteEntry[];
          if (Array.isArray(parsedH)) setQuoteHistory(parsedH);
        }
        const savedOrders = window.localStorage.getItem(RECENT_ORDERS_KEY);
        if (savedOrders) {
          const parsedO = JSON.parse(savedOrders) as SubmittedOrder[];
          if (Array.isArray(parsedO)) setRecentOrders(parsedO);
        }
      } catch {
        // Ignore malformed localStorage
      }
      hydratedRef.current = true;
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(ACTIVE_QUOTE_KEY, JSON.stringify(quoteConfig));
    } catch {
      // Ignore quota errors
    }
  }, [quoteConfig]);

  const quoteCalc = useMemo(() => calculatePrintQuote(quoteConfig), [quoteConfig]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, detail?: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const saveCurrentQuote = useCallback(
    (customLabel?: string): SavedQuoteEntry => {
      const calc = calculatePrintQuote(quoteConfig);
      const entry: SavedQuoteEntry = {
        id: `q-${Date.now()}`,
        createdAt: new Date().toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        config: { ...quoteConfig, finishingIds: [...quoteConfig.finishingIds] },
        totalVnd: calc.totalVnd,
        unitFinalVnd: calc.unitFinalVnd,
        discountPct: calc.discountPct,
        summaryLabel: customLabel || buildQuoteSummaryLabel(quoteConfig),
      };
      setQuoteHistory((prev) => {
        const next = [entry, ...prev].slice(0, 8);
        try {
          window.localStorage.setItem(QUOTE_HISTORY_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write error
        }
        return next;
      });
      return entry;
    },
    [quoteConfig]
  );

  const loadQuoteFromHistory = useCallback(
    (entry: SavedQuoteEntry) => {
      setQuoteConfig(entry.config);
      showToast('Đã khôi phục cấu hình báo giá', formatVnd(entry.totalVnd));
    },
    [showToast]
  );

  const deleteQuoteFromHistory = useCallback((id: string) => {
    setQuoteHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(QUOTE_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const applyPresetToQuote = useCallback(
    (preset: QuoteConfig, sourceTitle: string) => {
      setQuoteConfig({ ...preset, finishingIds: [...preset.finishingIds] });
      showToast('Đã áp dụng thông số vào bảng tính', sourceTitle);
      const target = document.getElementById('bao-gia');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [showToast]
  );

  const orderPresetDirectly = useCallback(
    (preset: QuoteConfig, sourceTitle: string) => {
      const nextConfig: QuoteConfig = { ...preset, finishingIds: [...preset.finishingIds] };
      setQuoteConfig(nextConfig);
      setOrderHighlightActive(true);
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
      highlightTimerRef.current = window.setTimeout(() => {
        setOrderHighlightActive(false);
      }, 1800);

      const calc = calculatePrintQuote(nextConfig);
      showToast(
        `Đã nạp cấu hình "${sourceTitle}" sang phiếu đặt in`,
        `${formatVnd(calc.totalVnd)} · ${nextConfig.quantity} sản phẩm`
      );
      const target = document.getElementById('dat-in-nhanh');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [showToast]
  );

  const sendActiveQuoteToOrder = useCallback(() => {
    saveCurrentQuote();
    setOrderHighlightActive(true);
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setOrderHighlightActive(false);
    }, 1600);

    showToast(
      'Đã đồng bộ báo giá sang phiếu đặt in',
      `${formatVnd(quoteCalc.totalVnd)} · ${quoteConfig.quantity} sản phẩm`
    );
    const target = document.getElementById('dat-in-nhanh');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [quoteCalc.totalVnd, quoteConfig.quantity, saveCurrentQuote, showToast]);

  const recordSubmittedOrder = useCallback((order: SubmittedOrder) => {
    setRecentOrders((prev) => {
      const next = [order, ...prev].slice(0, 6);
      try {
        window.localStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const tryMugPresetIn3D = useCallback(
    (preset: MugArtworkPresetId, label: string) => {
      setActiveMugPreset(preset);
      showToast('Đã nạp mẫu lên Studio Ép Ly Sứ 3D', label);
      const target = document.getElementById('ep-ly-su-3d');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [showToast]
  );

  return (
    <StudioWorkspaceContext.Provider
      value={{
        quoteConfig,
        quoteCalc,
        setQuoteConfig,
        quoteHistory,
        recentOrders,
        saveCurrentQuote,
        loadQuoteFromHistory,
        deleteQuoteFromHistory,
        applyPresetToQuote,
        orderPresetDirectly,
        sendActiveQuoteToOrder,
        recordSubmittedOrder,
        orderHighlightActive,
        activeMugPreset,
        setActiveMugPreset,
        tryMugPresetIn3D,
        showToast,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </StudioWorkspaceContext.Provider>
  );
}

export function useStudioWorkspace() {
  const ctx = useContext(StudioWorkspaceContext);
  if (!ctx) {
    throw new Error('useStudioWorkspace must be used inside StudioWorkspaceProvider');
  }
  return ctx;
}
