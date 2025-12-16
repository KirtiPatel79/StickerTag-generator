import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface TagData {
  id: string;
  [key: string]: string | number;
}

// Re-export types from editorStore for use in configs
export interface CanvasElement {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  locked: boolean;
  visible: boolean;
  opacity: number;
  zIndex: number;
  isPlaceholder?: boolean;
  placeholderKey?: string;
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textAlign?: string;
  textColor?: string;
  letterSpacing?: number;
  lineHeight?: number;
  shapeType?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number;
  isTransparent?: boolean;
  price?: string;
  oldPrice?: string;
  currency?: string;
  showStrikethrough?: boolean;
  strikethroughStyle?: 'line' | 'cross';
  priceSpacing?: number;
  src?: string;
  barcodeValue?: string;
  barcodeFormat?: string;
}

export interface PageSettings {
  width: number;
  height: number;
  unit: 'px' | 'in' | 'mm' | 'cm';
  orientation: 'portrait' | 'landscape';
  margins: { top: number; right: number; bottom: number; left: number };
  bleed: number;
  backgroundColor: string;
  tagWidth?: number;
  tagHeight?: number;
  tagGap?: number;
  tagUnit?: 'px' | 'in' | 'mm' | 'cm';
  showTagGrid?: boolean;
}

export interface TagConfig {
  id: string;
  name: string;
  createdAt: string;
  
  // Template Design (from editor)
  template: {
    elements: CanvasElement[];
    pageSettings: PageSettings;
  };
  
  // Field Mappings (CSV column → placeholder key)
  fieldMappings: Record<string, string>;
  
  // Layout Settings
  layoutSettings: {
    tagsPerPage: number;
    gridColumns?: number;
    gridRows?: number;
  };
}

interface GenerateState {
  tags: TagData[];
  tagsPerPage: number;
  currentPage: number;
  tagConfigs: TagConfig[];
  currentConfig: TagConfig | null;
  zoom: number;
  
  // Actions
  addTag: (tag: Omit<TagData, 'id'>) => void;
  updateTag: (id: string, updates: Partial<TagData>) => void;
  deleteTag: (id: string) => void;
  clearTags: () => void;
  setTags: (tags: TagData[]) => void;
  setTagsPerPage: (count: number) => void;
  setCurrentPage: (page: number) => void;
  setZoom: (zoom: number) => void;
  
  // Config actions
  saveConfig: (name: string, template: { elements: CanvasElement[]; pageSettings: PageSettings }, fieldMappings: Record<string, string>, layoutSettings: { tagsPerPage: number; gridColumns?: number; gridRows?: number }) => TagConfig;
  loadConfig: (config: TagConfig) => void;
  deleteConfig: (id: string) => void;
  setTagConfigs: (configs: TagConfig[]) => void;
  setCurrentConfig: (config: TagConfig | null) => void;
  
  // Bulk import
  importFromCSV: (data: Record<string, string | number>[]) => void;
}

export const useGenerateStore = create<GenerateState>((set, get) => ({
  tags: [],
  tagsPerPage: 6,
  currentPage: 1,
  tagConfigs: [],
  currentConfig: null,
  zoom: 100,

  addTag: (tag) => {
    const id = uuidv4();
    set((state) => ({
      tags: [...state.tags, { ...tag, id }],
    }));
  },

  updateTag: (id, updates) => {
    set((state) => ({
      tags: state.tags.map((tag) => 
        tag.id === id ? { ...tag, ...updates } : tag
      ),
    }));
  },

  deleteTag: (id) => {
    set((state) => ({
      tags: state.tags.filter((tag) => tag.id !== id),
    }));
  },

  clearTags: () => set({ tags: [], currentPage: 1 }),

  setTags: (tags) => set({ tags, currentPage: 1 }),

  setTagsPerPage: (count) => {
    const { tags, currentPage } = get();
    const totalPages = Math.ceil(tags.length / count);
    set({ 
      tagsPerPage: count,
      currentPage: Math.min(currentPage, Math.max(1, totalPages))
    });
  },

  setCurrentPage: (page) => set({ currentPage: page }),

  setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(400, zoom)) }),

  saveConfig: (name, template, fieldMappings, layoutSettings) => {
    const config: TagConfig = {
      id: uuidv4(),
      name,
      createdAt: new Date().toISOString(),
      template,
      fieldMappings,
      layoutSettings,
    };
    set((state) => ({
      tagConfigs: [...state.tagConfigs, config],
      currentConfig: config,
    }));
    return config;
  },

  loadConfig: (config) => {
    set({ 
      currentConfig: config,
      tagsPerPage: config.layoutSettings.tagsPerPage,
    });
  },

  deleteConfig: (id) => {
    set((state) => ({
      tagConfigs: state.tagConfigs.filter((c) => c.id !== id),
      currentConfig: state.currentConfig?.id === id ? null : state.currentConfig,
    }));
  },

  setTagConfigs: (configs) => set({ tagConfigs: configs }),

  setCurrentConfig: (config) => set({ currentConfig: config }),

  importFromCSV: (data) => {
    const tags: TagData[] = data.map((item) => ({
      id: uuidv4(),
      ...item,
    }));
    set({ tags, currentPage: 1 });
  },
}));
