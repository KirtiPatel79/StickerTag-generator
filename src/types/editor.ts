export type ElementType = 'text' | 'shape' | 'image' | 'price' | 'barcode' | 'qrcode' | 'date';

export type ShapeType = 'rectangle' | 'circle' | 'triangle' | 'badge' | 'arrow' | 'star' | 'hexagon' | 'diamond' | 'ribbon';

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked: boolean;
  visible: boolean;
  opacity: number;
  zIndex: number;
  isPlaceholder?: boolean; // if true, will be replaced during bulk generation
  placeholderKey?: string; // e.g., "product_name", "price"
  // Text properties
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: string;
  textColor?: string;
  letterSpacing?: number;
  lineHeight?: number;
  // Shape properties
  shapeType?: ShapeType;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number;
  isTransparent?: boolean;
  // Price properties
  price?: string;
  oldPrice?: string;
  currency?: string;
  showStrikethrough?: boolean;
  strikethroughStyle?: 'line' | 'cross'; // 'line' = standard, 'cross' = red X
  priceSpacing?: number;
  // Image properties
  src?: string;
  // Barcode properties
  barcodeValue?: string;
  barcodeFormat?: string;
}

export interface PageSettings {
  width: number;
  height: number;
  unit: 'px' | 'in' | 'mm';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  bleed: number;
  backgroundColor: string;
  // Tag layout settings
  tagWidth?: number;
  tagHeight?: number;
  tagGap?: number;
  showTagGrid?: boolean;
}

export interface Template {
  id: string;
  name: string;
  description?: string;
  pageSettings: PageSettings;
  elements: CanvasElement[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductData {
  [key: string]: string | number;
}

export type ExportFormat = 'pdf' | 'png' | 'jpg';

export interface ExportSettings {
  format: ExportFormat;
  quality: number;
  dpi: number;
  includeCropMarks: boolean;
  includeBleed: boolean;
}

export const PAGE_PRESETS = [
  { name: '3" × 5"', width: 3, height: 5, unit: 'in' as const },
  { name: 'A6', width: 105, height: 148, unit: 'mm' as const },
  { name: 'A7', width: 74, height: 105, unit: 'mm' as const },
  { name: 'US Letter', width: 8.5, height: 11, unit: 'in' as const },
  { name: 'A4', width: 210, height: 297, unit: 'mm' as const },
  { name: '4" × 6"', width: 4, height: 6, unit: 'in' as const },
];

export const TAG_PRESETS = [
  { name: 'Small Tag', width: 2, height: 3, unit: 'in' as const },
  { name: 'Medium Tag', width: 3, height: 4, unit: 'in' as const },
  { name: 'Large Tag', width: 4, height: 5, unit: 'in' as const },
  { name: 'Shelf Tag', width: 2.5, height: 1.5, unit: 'in' as const },
];
