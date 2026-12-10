export const STUDIO_ASSETS = {
  heatPress: '/assets/aistudio/hbcd18899610a44ef8d61c5998978cf36j_cb599445.jpg',
  saigonArtwork: '/assets/aistudio/Ph__ng_ti_n_truy__n_th_ng_f3c7993d.jpg',
  blankPolo: '/assets/aistudio/Screenshot_2026-12-10_130323_fead38be.png',
  epsonPrinter: '/assets/aistudio/Screenshot_2026-12-10_125956_5d1ef0df.png',
  logoLight: '/assets/aistudio/LOGO_1_452461d7.png',
  logoDark: '/assets/aistudio/LOGO_2_9375e8cc.png',
  mugPress: '/assets/aistudio/M_y-_p-Ly-S_-M_y-_p-H_nh-_nh-L_n-Ly-S_-4_871b64f3.jpg',
  mugLiberation: '/assets/aistudio/cover_d0a302fb.jpg',
  mugCouple: '/assets/aistudio/The_gioi_in_an_20260203145422371ly_su_coc_1761617277442_e2adcdd3.png',
  metalVideoProcess: '/assets/aistudio/VID_20261209_124136_228_7aedd346.mp4',
  metalVideoGloss: '/assets/aistudio/MicrosoftTeams-video_1e55f3c3.mp4',
  metalGalleryWall: '/assets/aistudio/metal_gallery_wall.jpg',
  canvasToteSaigon: '/assets/aistudio/Ph__ng_ti_n_truy__n_th_ng__1__0d1cfb68.jpg',
  canvasToteFlap: '/assets/aistudio/Ph__ng_ti_n_truy__n_th_ng_5bd83842.jpg',
} as const;

export type MugArtworkPresetId = 'liberation' | 'couple';

export type DivisionId = 'identity' | 'packaging' | 'uv-large' | 'sublimation';

export interface DivisionOption {
  id: DivisionId;
  name: string;
  shortName: string;
  description: string;
}

export interface ProductOption {
  id: string;
  divisionId: DivisionId;
  name: string;
  unitLabel: string;
  baseUnitVnd: number;
  defaultMaterialId: string;
  defaultDimensionId: string;
  allowedMaterials: string[];
  allowedDimensions: string[];
}

export interface MaterialOption {
  id: string;
  name: string;
  spec: string;
  multiplier: number;
}

export interface DimensionOption {
  id: string;
  label: string;
  detail: string;
  multiplier: number;
}

export interface FinishingOption {
  id: string;
  name: string;
  surchargePerUnitVnd: number;
  note: string;
}

export interface QuoteConfig {
  divisionId: DivisionId;
  productId: string;
  materialId: string;
  dimensionId: string;
  finishingIds: string[];
  quantity: number;
  speed: 'standard' | 'express';
}

export interface QuoteCalculation {
  baseUnitVnd: number;
  effectiveUnitVnd: number;
  finishingUnitVnd: number;
  subtotalBeforeDiscountVnd: number;
  discountPct: number;
  discountAmountVnd: number;
  expressSurchargeVnd: number;
  totalVnd: number;
  unitFinalVnd: number;
  leadTimeLabel: string;
}

export interface SavedQuoteEntry {
  id: string;
  createdAt: string;
  config: QuoteConfig;
  totalVnd: number;
  unitFinalVnd: number;
  discountPct: number;
  summaryLabel: string;
}

export interface PreflightFileItem {
  id: string;
  name: string;
  sizeBytes: number;
  extension: string;
  colorSpace: string;
  resolutionLabel: string;
  bleedStatus: string;
  passed: boolean;
}

export interface SubmittedOrder {
  orderCode: string;
  submittedAt: string;
  customerName: string;
  phone: string;
  email: string;
  company?: string;
  notes: string;
  quoteSummary: string;
  divisionName: string;
  productName: string;
  materialName: string;
  dimensionLabel: string;
  finishingNames: string[];
  quantity: number;
  speed: 'standard' | 'express';
  leadTimeLabel: string;
  unitFinalVnd: number;
  discountPct: number;
  totalVnd: number;
  files: PreflightFileItem[];
}

export const DIVISIONS: DivisionOption[] = [
  {
    id: 'sublimation',
    name: 'Quà tặng & In chuyển nhiệt',
    shortName: 'Quà tặng Chuyển nhiệt',
    description: 'Áo Polo/Thun, túi Canvas 340gsm, tranh nhôm ChromaLuxe, ly sứ in mực Epson UltraChrome DS.',
  },
  {
    id: 'identity',
    name: 'Nhận diện & Văn phòng',
    shortName: 'Nhận diện & Văn phòng',
    description: 'Danh thiếp, catalogue, folder, tiêu đề thư, phong bì và ấn phẩm hội nghị sắc nét.',
  },
  {
    id: 'packaging',
    name: 'Bao bì & Hộp cứng',
    shortName: 'Bao bì & Hộp cứng',
    description: 'Hộp nam châm cao cấp, hộp quà tặng doanh nghiệp, túi giấy và tem nhãn cuộn.',
  },
  {
    id: 'uv-large',
    name: 'Quảng cáo khổ lớn UV',
    shortName: 'Quảng cáo UV',
    description: 'Tranh backlit, standee, PP bồi formex, decal UV chống phai màu ngoài trời.',
  },
];

export const MATERIALS: MaterialOption[] = [
  { id: 'poly-pique', name: 'Vải Cá Sấu Poly', spec: '220gsm · Thoáng khí, bắt mực 99%', multiplier: 1.0 },
  { id: 'canvas-340', name: 'Canvas 340gsm', spec: 'Dệt dày tự nhiên · Chịu lực tốt', multiplier: 1.08 },
  { id: 'aluminum-1mm', name: 'Nhôm Phủ Bóng 1mm', spec: 'Chống trầy · Độ sâu màu cao', multiplier: 1.35 },
  { id: 'ceramic-gloss', name: 'Gốm Sứ Quai C 11oz (Tráng Men A+)', spec: '330ml · Men trắng bóng chuẩn 185°C', multiplier: 1.0 },
  { id: 'ceramic-heart-gloss', name: 'Gốm Sứ Quai Tim 11oz (Đôi/Quà Tặng)', spec: '330ml · Quai tim đôi phủ bóng cao cấp', multiplier: 1.18 },
  { id: 'combo-gift-pack', name: 'Bộ Combo 3 Món Đồng Bộ TNL', spec: 'Ly Sứ 11oz + Áo Polo 220gsm + Túi Canvas 340gsm', multiplier: 1.0 },
  { id: 'couche-300', name: 'Couche 300gsm', spec: 'Bề mặt láng mịn · Chuẩn Offset/KTS', multiplier: 1.0 },
  { id: 'art-paper-320', name: 'Giấy Mỹ Thuật 320gsm', spec: 'Gân nhẹ sang trọng · Bám ép kim', multiplier: 1.28 },
  { id: 'rigid-board-25', name: 'Carton Lạnh 2.5mm', spec: 'Bồi Couche 150gsm · Cứng cáp', multiplier: 1.25 },
  { id: 'uv-pp-formex', name: 'PP Cán Mờ Bồi Formex 5mm', spec: 'Mực UV bền màu ngoài trời', multiplier: 1.15 },
];

export const DIMENSIONS: DimensionOption[] = [
  { id: 'a4', label: 'A4 (21×29.7cm)', detail: 'Khổ tiêu chuẩn', multiplier: 1.0 },
  { id: 'a3', label: 'A3 (29.7×42cm)', detail: 'Khổ in ngực/lưng lớn', multiplier: 1.28 },
  { id: 'a2', label: 'A2 (42×59.4cm)', detail: 'Poster & tranh treo', multiplier: 1.65 },
  { id: '60x90', label: '60×90cm', detail: 'Khổ lớn trưng bày', multiplier: 2.25 },
  { id: 'standard-card', label: '90×54mm', detail: 'Chuẩn danh thiếp / hộp', multiplier: 0.85 },
];

export const FINISHINGS: FinishingOption[] = [
  { id: 'heat-2sides', name: 'Ép nhiệt 2 mặt', surchargePerUnitVnd: 28000, note: 'In chuyển nhiệt mặt trước & sau' },
  { id: 'laminate-matte', name: 'Cán mờ / bóng', surchargePerUnitVnd: 6500, note: 'Chống nước, tăng độ sâu màu' },
  { id: 'foil-stamping', name: 'Ép kim nhũ vàng / bạc', surchargePerUnitVnd: 18000, note: 'Nhấn logo ánh kim sắc nét' },
  { id: 'uv-spot', name: 'Phủ UV định hình', surchargePerUnitVnd: 14000, note: 'Nổi khối chi tiết thương hiệu' },
  { id: 'gift-box-pack', name: 'Đóng gói hộp quà TNL', surchargePerUnitVnd: 22000, note: 'Kèm giấy nến & tem niêm phong' },
];

export const PRODUCTS: ProductOption[] = [
  {
    id: 'polo-sublimation',
    divisionId: 'sublimation',
    name: 'Áo Polo Cổ Sọc In Chuyển Nhiệt',
    unitLabel: 'áo',
    baseUnitVnd: 165000,
    defaultMaterialId: 'poly-pique',
    defaultDimensionId: 'a3',
    allowedMaterials: ['poly-pique'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'canvas-tote',
    divisionId: 'sublimation',
    name: 'Túi Tote Canvas 340gsm Toàn Khổ',
    unitLabel: 'túi',
    baseUnitVnd: 95000,
    defaultMaterialId: 'canvas-340',
    defaultDimensionId: 'a3',
    allowedMaterials: ['canvas-340'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'aluminum-print',
    divisionId: 'sublimation',
    name: 'Tranh Nhôm Nghệ Thuật Chuyển Nhiệt',
    unitLabel: 'tấm',
    baseUnitVnd: 240000,
    defaultMaterialId: 'aluminum-1mm',
    defaultDimensionId: 'a2',
    allowedMaterials: ['aluminum-1mm'],
    allowedDimensions: ['a4', 'a3', 'a2', '60x90'],
  },
  {
    id: 'ceramic-mug',
    divisionId: 'sublimation',
    name: 'Ly Sứ Quai C / Quai Tim (11oz)',
    unitLabel: 'ly',
    baseUnitVnd: 75000,
    defaultMaterialId: 'ceramic-gloss',
    defaultDimensionId: 'a4',
    allowedMaterials: ['ceramic-gloss', 'ceramic-heart-gloss'],
    allowedDimensions: ['a4'],
  },
  {
    id: 'gift-combo-set',
    divisionId: 'sublimation',
    name: 'Combo Quà Tặng (Ly Sứ + Áo Polo + Túi Canvas)',
    unitLabel: 'bộ',
    baseUnitVnd: 315000,
    defaultMaterialId: 'combo-gift-pack',
    defaultDimensionId: 'a3',
    allowedMaterials: ['combo-gift-pack'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'business-card-set',
    divisionId: 'identity',
    name: 'Danh Thiếp Doanh Nghiệp (Hộp 100 tờ)',
    unitLabel: 'hộp',
    baseUnitVnd: 120000,
    defaultMaterialId: 'couche-300',
    defaultDimensionId: 'standard-card',
    allowedMaterials: ['couche-300', 'art-paper-320'],
    allowedDimensions: ['standard-card'],
  },
  {
    id: 'catalogue-brochure',
    divisionId: 'identity',
    name: 'Catalogue / Hồ Sơ Năng Lực (16 trang)',
    unitLabel: 'cuốn',
    baseUnitVnd: 54000,
    defaultMaterialId: 'couche-300',
    defaultDimensionId: 'a4',
    allowedMaterials: ['couche-300', 'art-paper-320'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'rigid-magnet-box',
    divisionId: 'packaging',
    name: 'Hộp Cứng Nam Châm Quà Doanh Nghiệp',
    unitLabel: 'hộp',
    baseUnitVnd: 135000,
    defaultMaterialId: 'rigid-board-25',
    defaultDimensionId: 'a4',
    allowedMaterials: ['rigid-board-25', 'art-paper-320'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'luxury-paper-bag',
    divisionId: 'packaging',
    name: 'Túi Giấy Dây Dệt Cao Cấp',
    unitLabel: 'túi',
    baseUnitVnd: 32000,
    defaultMaterialId: 'couche-300',
    defaultDimensionId: 'a4',
    allowedMaterials: ['couche-300', 'art-paper-320'],
    allowedDimensions: ['a4', 'a3'],
  },
  {
    id: 'uv-poster-formex',
    divisionId: 'uv-large',
    name: 'Tranh Quảng Cáo UV Bồi Formex',
    unitLabel: 'tấm',
    baseUnitVnd: 185000,
    defaultMaterialId: 'uv-pp-formex',
    defaultDimensionId: '60x90',
    allowedMaterials: ['uv-pp-formex', 'canvas-340'],
    allowedDimensions: ['a2', '60x90'],
  },
];

export const BULK_TIERS = [
  { qty: 1, label: '1', discountPct: 0 },
  { qty: 10, label: '10', discountPct: 8 },
  { qty: 50, label: '50', discountPct: 16 },
  { qty: 100, label: '100', discountPct: 24 },
  { qty: 500, label: '500+', discountPct: 32 },
] as const;

export function getBulkDiscountPct(quantity: number): number {
  if (quantity >= 500) return 32;
  if (quantity >= 100) return 24;
  if (quantity >= 50) return 16;
  if (quantity >= 10) return 8;
  return 0;
}

export function calculatePrintQuote(config: QuoteConfig): QuoteCalculation {
  const product = PRODUCTS.find((p) => p.id === config.productId) ?? PRODUCTS[0];
  const material = MATERIALS.find((m) => m.id === config.materialId) ?? MATERIALS[0];
  const dimension = DIMENSIONS.find((d) => d.id === config.dimensionId) ?? DIMENSIONS[0];

  const effectiveUnitVnd = Math.round(
    product.baseUnitVnd * material.multiplier * dimension.multiplier
  );

  const finishingUnitVnd = config.finishingIds.reduce((sum, fId) => {
    const fin = FINISHINGS.find((f) => f.id === fId);
    return sum + (fin ? fin.surchargePerUnitVnd : 0);
  }, 0);

  const combinedUnitVnd = effectiveUnitVnd + finishingUnitVnd;
  const subtotalBeforeDiscountVnd = combinedUnitVnd * Math.max(1, config.quantity);

  const discountPct = getBulkDiscountPct(config.quantity);
  const discountAmountVnd = Math.round((subtotalBeforeDiscountVnd * discountPct) / 100);
  const afterDiscountVnd = subtotalBeforeDiscountVnd - discountAmountVnd;

  const expressSurchargeVnd =
    config.speed === 'express' ? Math.round(afterDiscountVnd * 0.35) : 0;

  const totalVnd = afterDiscountVnd + expressSurchargeVnd;
  const unitFinalVnd = Math.round(totalVnd / Math.max(1, config.quantity));

  const leadTimeLabel =
    config.speed === 'express'
      ? 'Lấy gấp trong ngày (4–8 giờ tại xưởng TP.HCM)'
      : config.quantity >= 100
      ? 'Tiêu chuẩn 3–4 ngày làm việc'
      : 'Tiêu chuẩn 24–48 giờ làm việc';

  return {
    baseUnitVnd: product.baseUnitVnd,
    effectiveUnitVnd,
    finishingUnitVnd,
    subtotalBeforeDiscountVnd,
    discountPct,
    discountAmountVnd,
    expressSurchargeVnd,
    totalVnd,
    unitFinalVnd,
    leadTimeLabel,
  };
}

export function formatVnd(amount: number): string {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount)) + ' ₫';
}

export interface PortfolioItem {
  id: string;
  title: string;
  divisionId: DivisionId;
  categoryLabel: string;
  summary: string;
  mockupKind:
    | 'polo-saigon'
    | 'tote-saigon'
    | 'metal-bitexco'
    | 'mug-liberation'
    | 'mug-couple'
    | 'stationery-tnl'
    | 'rigid-box-tnl'
    | 'uv-backlit';
  featuredSpan?: 'wide' | 'normal';
  linkedMugPreset?: MugArtworkPresetId;
  specs: {
    dpi: string;
    inkSystem: string;
    materialGsm: string;
    pressTemp: string;
    pressTime: string;
    colorProfile: string;
  };
  linkedQuotePreset: QuoteConfig;
}

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'saigon-polo',
    title: 'Áo Polo Đồng Phục — Saigon Skyline Edition',
    divisionId: 'sublimation',
    categoryLabel: 'Quà tặng Chuyển nhiệt',
    summary:
      'Phôi áo Polo trắng viền cổ đỏ-đen in chuyển nhiệt trực tiếp từ giấy Epson DS, giữ nguyên độ chuyển sắc hoàng hôn và sông Sài Gòn mà không cộm mặt vải.',
    mockupKind: 'polo-saigon',
    featuredSpan: 'wide',
    specs: {
      dpi: '2400 × 1200 DPI',
      inkSystem: 'Epson UltraChrome DS (CMYK)',
      materialGsm: 'Vải Cá Sấu Poly 220gsm',
      pressTemp: '200°C',
      pressTime: '45 giây · Áp lực trung bình',
      colorProfile: 'TNL Sublimation ICC v4 · Chuẩn màu 99%',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'polo-sublimation',
      materialId: 'poly-pique',
      dimensionId: 'a3',
      finishingIds: ['heat-2sides'],
      quantity: 50,
      speed: 'standard',
    },
  },
  {
    id: 'mug-liberation',
    title: 'Ly Sứ Kỷ Niệm — "Mừng Đại Lễ Giải Phóng"',
    divisionId: 'sublimation',
    categoryLabel: 'Quà tặng Chuyển nhiệt',
    summary:
      'Cặp ly sứ 11oz men bóng cao cấp in vòng 360° họa tiết chibi kỷ niệm Đại lễ Giải phóng cùng lá cờ đỏ sao vàng & tên riêng Hồng Ngọc sắc nét.',
    mockupKind: 'mug-liberation',
    linkedMugPreset: 'liberation',
    specs: {
      dpi: '2400 × 1200 DPI',
      inkSystem: 'Epson UltraChrome DS High-Density',
      materialGsm: 'Gốm Sứ Tráng Men Polymer A+ 11oz',
      pressTemp: '185°C',
      pressTime: '180 giây · Khuôn ép 360°',
      colorProfile: 'Ceramic Gloss ICC · Bền máy rửa chén',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'ceramic-mug',
      materialId: 'ceramic-gloss',
      dimensionId: 'a4',
      finishingIds: ['gift-box-pack'],
      quantity: 50,
      speed: 'standard',
    },
  },
  {
    id: 'mug-couple',
    title: 'Ly Sứ Đôi — "Anh Chiều · Bé Điệu"',
    divisionId: 'sublimation',
    categoryLabel: 'Quà tặng Chuyển nhiệt',
    summary:
      'Bộ ly sứ đôi cá nhân hóa chibi chân dung áo yếm vàng-xanh kèm chữ "Anh chiều" & "Bé điệu", lớp men bóng chống trầy giữ màu tươi rực rỡ.',
    mockupKind: 'mug-couple',
    linkedMugPreset: 'couple',
    specs: {
      dpi: '2400 × 1200 DPI',
      inkSystem: 'Epson UltraChrome DS (CMYK)',
      materialGsm: 'Gốm Sứ Quai C / Quai Tim 11oz',
      pressTemp: '185°C',
      pressTime: '180 giây · Cố định băng keo Kapton',
      colorProfile: 'Skin-Tone Portrait ICC · Chuẩn màu 99%',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'ceramic-mug',
      materialId: 'ceramic-heart-gloss',
      dimensionId: 'a4',
      finishingIds: ['gift-box-pack'],
      quantity: 10,
      speed: 'standard',
    },
  },
  {
    id: 'saigon-tote',
    title: 'Túi Tote Canvas 340gsm — Sài Gòn Sông Nước',
    divisionId: 'sublimation',
    categoryLabel: 'Quà tặng Chuyển nhiệt',
    summary:
      'Túi vải bố Canvas 340gsm dệt dày, ép nhiệt phủ toàn mặt trước với họa tiết Bitexco sắc nét, không bong tróc khi giặt.',
    mockupKind: 'tote-saigon',
    specs: {
      dpi: '2400 × 1200 DPI',
      inkSystem: 'Epson UltraChrome DS',
      materialGsm: 'Canvas Poly-Cotton 340gsm',
      pressTemp: '195°C',
      pressTime: '50 giây',
      colorProfile: 'AdobeRGB → CMYK DS',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'canvas-tote',
      materialId: 'canvas-340',
      dimensionId: 'a3',
      finishingIds: ['gift-box-pack'],
      quantity: 100,
      speed: 'standard',
    },
  },
  {
    id: 'bitexco-metal',
    title: 'Tranh Nhôm Nghệ Thuật — Bitexco & Bến Bạch Đằng',
    divisionId: 'sublimation',
    categoryLabel: 'Quà tặng Chuyển nhiệt',
    summary:
      'Tấm nhôm phủ lớp polymer quang học 1mm tạo hiệu ứng chiều sâu tương phản cao cho ảnh kiến trúc và quà tặng đối tác.',
    mockupKind: 'metal-bitexco',
    specs: {
      dpi: '2400 × 1200 DPI',
      inkSystem: 'Epson UltraChrome DS High-Density',
      materialGsm: 'Nhôm tráng phủ 1.0mm',
      pressTemp: '200°C',
      pressTime: '65 giây · Ép phẳng đồng nhiệt',
      colorProfile: 'High-Gloss Metal ICC',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'aluminum-print',
      materialId: 'aluminum-1mm',
      dimensionId: 'a2',
      finishingIds: ['gift-box-pack'],
      quantity: 10,
      speed: 'standard',
    },
  },
  {
    id: 'corp-stationery',
    title: 'Bộ Nhận Diện Văn Phòng & Danh Thiếp Ép Kim',
    divisionId: 'identity',
    categoryLabel: 'Nhận diện & Văn phòng',
    summary:
      'Hệ thống danh thiếp, bìa hồ sơ và catalogue in KTS chuẩn màu Pantone cam #F37021, kết hợp ép kim nhũ và cán mờ chống trầy.',
    mockupKind: 'stationery-tnl',
    specs: {
      dpi: '2400 × 2400 DPI Laser',
      inkSystem: 'Toner CMYK + Spot Orange Match',
      materialGsm: 'Giấy Mỹ Thuật 320gsm / Couche 300gsm',
      pressTemp: '115°C (Ép kim khuôn đồng)',
      pressTime: '2 giây / lượt',
      colorProfile: 'ISO Coated v2 (FOGRA39)',
    },
    linkedQuotePreset: {
      divisionId: 'identity',
      productId: 'business-card-set',
      materialId: 'art-paper-320',
      dimensionId: 'standard-card',
      finishingIds: ['laminate-matte', 'foil-stamping'],
      quantity: 10,
      speed: 'standard',
    },
  },
  {
    id: 'rigid-gift-box',
    title: 'Hộp Cứng Nam Châm Quà Tặng Doanh Nghiệp',
    divisionId: 'packaging',
    categoryLabel: 'Bao bì & Hộp cứng',
    summary:
      'Cấu trúc carton lạnh 2.5mm cắt CNC chính xác, bồi giấy cán mờ navy đậm phối ép kim cam thương hiệu và khay mút định hình.',
    mockupKind: 'rigid-box-tnl',
    specs: {
      dpi: '1200 × 1200 DPI Offset',
      inkSystem: 'Mực Offset 4 màu + Phủ UV định hình',
      materialGsm: 'Carton Lạnh 2.5mm + Couche 150gsm',
      pressTemp: '120°C (Bồi keo nhiệt)',
      pressTime: 'Gia công bán tự động',
      colorProfile: 'CMYK + Pantone 1585 C',
    },
    linkedQuotePreset: {
      divisionId: 'packaging',
      productId: 'rigid-magnet-box',
      materialId: 'rigid-board-25',
      dimensionId: 'a4',
      finishingIds: ['laminate-matte', 'foil-stamping', 'uv-spot'],
      quantity: 50,
      speed: 'standard',
    },
  },
  {
    id: 'uv-exhibition-panel',
    title: 'Tranh Trưng Bày & Bảng Hiệu Quảng Cáo UV 60×90',
    divisionId: 'uv-large',
    categoryLabel: 'Quảng cáo UV',
    summary:
      'In phun UV phẳng trực tiếp lên PP bồi Formex 5mm cho không gian triển lãm, độ bền màu trên 3 năm dưới ánh đèn showroom.',
    mockupKind: 'uv-backlit',
    specs: {
      dpi: '1440 × 1440 DPI UV LED',
      inkSystem: 'Mực UV LED 6 kênh (CMYK + Lc + Lm)',
      materialGsm: 'PP Cán Mờ + Formex 5mm',
      pressTemp: 'Sấy lạnh UV LED 395nm',
      pressTime: 'Khô tức thì 0.4 giây',
      colorProfile: 'Wide Gamut UV ICC',
    },
    linkedQuotePreset: {
      divisionId: 'uv-large',
      productId: 'uv-poster-formex',
      materialId: 'uv-pp-formex',
      dimensionId: '60x90',
      finishingIds: ['laminate-matte'],
      quantity: 10,
      speed: 'express',
    },
  },
];

export interface EquipmentItem {
  id: string;
  name: string;
  role: string;
  image: string;
  summary: string;
  specs: Array<{ label: string; value: string }>;
  modalSpecs: PortfolioItem['specs'];
  linkedQuotePreset: QuoteConfig;
  linkedMugPreset?: MugArtworkPresetId;
}

export const STUDIO_EQUIPMENT: EquipmentItem[] = [
  {
    id: 'epson-sc-f530',
    name: 'Epson SureColor SC-F530 (24 inch)',
    role: 'Máy in chuyển nhiệt kỹ thuật số khổ 610mm',
    image: STUDIO_ASSETS.epsonPrinter,
    summary:
      'Trang bị đầu phun PrecisionCore MicroTFP kết hợp hệ thống bình mực UltraChrome DS chính hãng, kiểm soát hạt mực chính xác cho áo thể thao, túi canvas và quà tặng nhôm/gốm.',
    specs: [
      { label: 'Độ phân giải tối đa', value: '2400 × 1200 DPI' },
      { label: 'Hệ mực chuyên dụng', value: 'UltraChrome DS (CMYK)' },
      { label: 'Khổ giấy cuộn / tờ', value: '610mm (24") · Cắt tự động' },
      { label: 'Độ chính xác màu', value: 'ΔE < 1.8 (99% ICC Match)' },
    ],
    modalSpecs: {
      dpi: '2400 × 1200 DPI PrecisionCore',
      inkSystem: 'Epson UltraChrome DS 4 bình 140ml',
      materialGsm: 'Giấy chuyển nhiệt DS Transfer 105gsm',
      pressTemp: 'Đầu phun Piezo không sinh nhiệt',
      pressTime: 'Tốc độ 62 giây / bản A1',
      colorProfile: 'Epson Edge Print ICC · Chuẩn màu 99%',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'polo-sublimation',
      materialId: 'poly-pique',
      dimensionId: 'a3',
      finishingIds: [],
      quantity: 50,
      speed: 'standard',
    },
  },
  {
    id: 'heat-press-4060',
    name: 'Máy Ép Nhiệt Phẳng Clamshell 40×60cm',
    role: 'Hệ thống ép nhiệt công nghiệp mâm nhiệt đúc nguyên khối',
    image: STUDIO_ASSETS.heatPress,
    summary:
      'Khung thép sơn tĩnh điện đen mờ kết hợp đệm silicone đỏ đàn hồi cao chịu nhiệt 250°C và mâm nhiệt phẳng phủ chống dính trắng, đảm bảo lực ép đều toàn khổ A3+.',
    specs: [
      { label: 'Vùng ép hiệu dụng', value: '400 × 600 mm (Khổ A3+)' },
      { label: 'Dải nhiệt độ số', value: '0°C – 250°C (±1°C PID)' },
      { label: 'Thời gian ép chuẩn', value: '45s – 65s · Tự báo chuông' },
      { label: 'Đệm bàn ép dưới', value: 'Silicone Đỏ 10mm chịu lực' },
    ],
    modalSpecs: {
      dpi: 'Tương thích bản in 2400 DPI',
      inkSystem: 'Thăng hoa khí hóa mực ở 195–205°C',
      materialGsm: 'Đa chất liệu: Vải Poly, Canvas, Nhôm, Đá',
      pressTemp: '200°C ổn định toàn bề mặt',
      pressTime: '45 giây (Vải) · 65 giây (Nhôm)',
      colorProfile: 'Độ lệch nhiệt bề mặt < ±1.5°C',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'aluminum-print',
      materialId: 'aluminum-1mm',
      dimensionId: 'a3',
      finishingIds: ['heat-2sides'],
      quantity: 10,
      speed: 'standard',
    },
  },
  {
    id: 'mug-press-digital',
    name: 'Máy Ép Nhiệt Ly Sứ Kỹ Thuật Số 360°',
    role: 'Khuôn ép silicone đỏ ôm trọn thân ly 11oz — Đếm ngược LED tự động',
    image: STUDIO_ASSETS.mugPress,
    summary:
      'Trang bị khuôn nhiệt bọc silicone đỏ chịu nhiệt cao, tay gạt trợ lực đỏ-đen và bộ điều khiển LED số chính xác 185°C / 180 giây giúp hình in bám sâu đều vòng thân ly.',
    specs: [
      { label: 'Khuôn ôm thân ly', value: 'Ly 11oz · Góc phủ 360°' },
      { label: 'Nhiệt độ ép chuẩn', value: '185°C (±1°C LED số)' },
      { label: 'Thời gian thăng hoa', value: '180 giây · Tự báo chuông' },
      { label: 'Hệ tay gạt khóa', value: 'Đòn bẩy lò xo chống trượt' },
    ],
    modalSpecs: {
      dpi: 'Tương thích bản in Epson 2400 DPI',
      inkSystem: 'Thăng hoa phủ men Polymer gốm sứ',
      materialGsm: 'Ly sứ trắng, ly quai tim, ly đổi màu 11oz',
      pressTemp: '185°C chuẩn xác toàn chu vi',
      pressTime: '180 giây · Làm nguội tự nhiên',
      colorProfile: 'Độ phủ men bóng chống rửa trôi > 500 lượt',
    },
    linkedQuotePreset: {
      divisionId: 'sublimation',
      productId: 'ceramic-mug',
      materialId: 'ceramic-gloss',
      dimensionId: 'a4',
      finishingIds: ['gift-box-pack'],
      quantity: 50,
      speed: 'standard',
    },
    linkedMugPreset: 'liberation',
  },
];

export interface BrandColorToken {
  id: string;
  name: string;
  role: string;
  group: 'brand' | 'cmyk';
  hex: string;
  rgb: string;
  cmyk: string;
  usage: string;
}

export const BRAND_COLOR_TOKENS: BrandColorToken[] = [
  {
    id: 'brand-orange',
    name: 'Vibrant Brand Orange',
    role: 'Điểm nhấn chính & Vòng mặt trời 8 tia',
    group: 'brand',
    hex: '#F37021',
    rgb: '243, 112, 33',
    cmyk: '0, 68, 95, 0',
    usage: 'Nút hành động chính (CTA), tia logo TNL, trạng thái kích hoạt và năng lượng nhiệt ép.',
  },
  {
    id: 'brand-orange-light',
    name: 'Solar Glow Orange',
    role: 'Điểm nhấn Hover & Tỏa nhiệt',
    group: 'brand',
    hex: '#FF8C42',
    rgb: '255, 140, 66',
    cmyk: '0, 55, 80, 0',
    usage: 'Trạng thái rê chuột, điểm sáng trên nền tối và hiệu ứng sóng nhiệt 3D.',
  },
  {
    id: 'brand-navy',
    name: 'Deep Slate Navy',
    role: 'Chữ Logo Sáng & Khối cấu trúc Tối',
    group: 'brand',
    hex: '#263344',
    rgb: '38, 51, 68',
    cmyk: '82, 65, 42, 45',
    usage: 'Monogram TNL chế độ Sáng, tiêu đề chính và bề mặt thẻ nâng cao chế độ Tối.',
  },
  {
    id: 'brand-navy-deep',
    name: 'Midnight Ink',
    role: 'Nền Canvas Chế độ Tối',
    group: 'brand',
    hex: '#111827',
    rgb: '17, 24, 39',
    cmyk: '85, 72, 48, 68',
    usage: 'Nền không gian xưởng chế độ Tối, tạo độ tương phản cao cho sắc cam và chữ trắng.',
  },
  {
    id: 'pure-white',
    name: 'Pure Paper White',
    role: 'Chữ Logo Tối & Bề mặt Giấy Sáng',
    group: 'brand',
    hex: '#FFFFFF',
    rgb: '255, 255, 255',
    cmyk: '0, 0, 0, 0',
    usage: 'Monogram TNL chế độ Tối, thẻ nội dung sạch và phôi áo Polo trắng.',
  },
  {
    id: 'surface-light',
    name: 'Architectural Paper',
    role: 'Nền Canvas Chế độ Sáng',
    group: 'brand',
    hex: '#F8FAFC',
    rgb: '248, 250, 252',
    cmyk: '2, 1, 0, 0',
    usage: 'Nền trang chế độ Sáng với lưới kỹ thuật 1px sắc nét.',
  },
  {
    id: 'cmyk-cyan',
    name: 'Sublimation Cyan',
    role: 'Mực Kênh C · UltraChrome DS',
    group: 'cmyk',
    hex: '#00AEEF',
    rgb: '0, 174, 239',
    cmyk: '100, 0, 0, 0',
    usage: 'Dải màu bầu trời & sông Sài Gòn trên bản in chuyển nhiệt.',
  },
  {
    id: 'cmyk-magenta',
    name: 'Sublimation Magenta',
    role: 'Mực Kênh M · UltraChrome DS',
    group: 'cmyk',
    hex: '#EC008C',
    rgb: '236, 0, 140',
    cmyk: '0, 100, 0, 0',
    usage: 'Tạo sắc hoàng hôn, điểm kiểm tra căn tram (registration mark).',
  },
  {
    id: 'cmyk-yellow',
    name: 'Sublimation Yellow',
    role: 'Mực Kênh Y · UltraChrome DS',
    group: 'cmyk',
    hex: '#FFF200',
    rgb: '255, 242, 0',
    cmyk: '0, 0, 100, 0',
    usage: 'Pha sắc cam thương hiệu #F37021 và ánh nắng rực rỡ.',
  },
  {
    id: 'cmyk-key',
    name: 'High-Density Black (K)',
    role: 'Mực Kênh K · UltraChrome DS',
    group: 'cmyk',
    hex: '#231F20',
    rgb: '35, 31, 32',
    cmyk: '0, 0, 0, 100',
    usage: 'Chiều sâu bóng đổ, viền chi tiết sắc nét và chữ nhỏ 6pt.',
  },
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export const STUDIO_CONTACT = {
  brandName: 'TNL DESIGN & PRINT',
  hotline: '0909 738 268',
  hotlineHref: 'tel:0909738268',
  zaloLabel: 'Zalo Xưởng In: 0909 738 268',
  zaloHref: 'https://zalo.me/0909738268',
  email: 'innhanh@tnldesignprint.vn',
  address: '268 Nguyễn Đình Chiểu, Quận 3, TP. Hồ Chí Minh',
  hours: 'Thứ 2 – Thứ 7 · 08:00 – 19:30',
} as const;
