import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

interface CanvasElement {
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

interface PageSettings {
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

interface Template {
  id: string;
  name: string;
  description?: string;
  pageSettings: PageSettings;
  elements: CanvasElement[];
  createdAt: string;
  updatedAt: string;
}

interface ProductData {
  [key: string]: string | number;
}

interface HistoryState {
  elements: CanvasElement[];
  pageSettings: PageSettings;
}

interface EditorState {
  elements: CanvasElement[];
  selectedElementId: string | null;
  pageSettings: PageSettings;
  zoom: number;
  showGrid: boolean;
  snapToGrid: boolean;
  gridSize: number;
  isDarkMode: boolean;
  currentTemplate: Template | null;
  bulkData: ProductData[];
  fieldMappings: Record<string, string>;
  history: HistoryState[];
  historyIndex: number;
  addElement: (element: Omit<CanvasElement, 'id' | 'zIndex'>) => void;
  updateElement: (id: string, updates: Partial<CanvasElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  selectElement: (id: string | null) => void;
  setPageSettings: (settings: Partial<PageSettings>) => void;
  setZoom: (zoom: number) => void;
  toggleGrid: () => void;
  toggleSnapToGrid: () => void;
  setGridSize: (size: number) => void;
  toggleDarkMode: () => void;
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  moveLayerUp: (id: string) => void;
  moveLayerDown: (id: string) => void;
  saveAsTemplate: (name: string, description?: string) => Template;
  loadTemplate: (template: Template) => void;
  clearCanvas: () => void;
  setBulkData: (data: ProductData[]) => void;
  setFieldMappings: (mappings: Record<string, string>) => void;
  undo: () => void;
  redo: () => void;
  saveToHistory: () => void;
}

const defaultPageSettings: PageSettings = {
  width: 3,
  height: 5,
  unit: 'in',
  orientation: 'portrait',
  margins: { top: 0.125, right: 0.125, bottom: 0.125, left: 0.125 },
  bleed: 0.125,
  backgroundColor: '#ffffff',
  showTagGrid: false,
};

export const useEditorStore = create<EditorState>((set, get) => ({
  elements: [],
  selectedElementId: null,
  pageSettings: defaultPageSettings,
  zoom: 100,
  showGrid: true,
  snapToGrid: true,
  gridSize: 10,
  isDarkMode: false,
  currentTemplate: null,
  bulkData: [],
  fieldMappings: {},
  history: [],
  historyIndex: -1,

  addElement: (element) => {
    const id = uuidv4();
    const { elements } = get();
    const zIndex = elements.length > 0 ? Math.max(...elements.map(e => e.zIndex)) + 1 : 0;
    set((state) => ({
      elements: [...state.elements, { ...element, id, zIndex }],
      selectedElementId: id,
    }));
    get().saveToHistory();
  },

  updateElement: (id, updates) => {
    set((state) => ({
      elements: state.elements.map((el) => el.id === id ? { ...el, ...updates } : el),
    }));
  },

  deleteElement: (id) => {
    set((state) => ({
      elements: state.elements.filter((el) => el.id !== id),
      selectedElementId: state.selectedElementId === id ? null : state.selectedElementId,
    }));
    get().saveToHistory();
  },

  duplicateElement: (id) => {
    const { elements, addElement } = get();
    const element = elements.find((el) => el.id === id);
    if (element) {
      const { id: _id, zIndex: _z, ...rest } = element;
      addElement({ ...rest, x: rest.x + 20, y: rest.y + 20 });
    }
  },

  selectElement: (id) => set({ selectedElementId: id }),

  setPageSettings: (settings) => set((state) => ({
    pageSettings: { ...state.pageSettings, ...settings },
  })),

  setZoom: (zoom) => set({ zoom: Math.max(25, Math.min(400, zoom)) }),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
  setGridSize: (size) => set({ gridSize: size }),
  toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

  bringToFront: (id) => {
    const { elements } = get();
    const maxZ = Math.max(...elements.map(e => e.zIndex));
    set((state) => ({
      elements: state.elements.map((el) => el.id === id ? { ...el, zIndex: maxZ + 1 } : el),
    }));
    get().saveToHistory();
  },

  sendToBack: (id) => {
    const { elements } = get();
    const minZ = Math.min(...elements.map(e => e.zIndex));
    set((state) => ({
      elements: state.elements.map((el) => el.id === id ? { ...el, zIndex: minZ - 1 } : el),
    }));
    get().saveToHistory();
  },

  moveLayerUp: (id) => {
    const { elements } = get();
    const element = elements.find(e => e.id === id);
    if (!element) return;
    const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    const currentIndex = sortedElements.findIndex(e => e.id === id);
    if (currentIndex < sortedElements.length - 1) {
      const nextElement = sortedElements[currentIndex + 1];
      set((state) => ({
        elements: state.elements.map((el) => {
          if (el.id === id) return { ...el, zIndex: nextElement.zIndex };
          if (el.id === nextElement.id) return { ...el, zIndex: element.zIndex };
          return el;
        }),
      }));
      get().saveToHistory();
    }
  },

  moveLayerDown: (id) => {
    const { elements } = get();
    const element = elements.find(e => e.id === id);
    if (!element) return;
    const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);
    const currentIndex = sortedElements.findIndex(e => e.id === id);
    if (currentIndex > 0) {
      const prevElement = sortedElements[currentIndex - 1];
      set((state) => ({
        elements: state.elements.map((el) => {
          if (el.id === id) return { ...el, zIndex: prevElement.zIndex };
          if (el.id === prevElement.id) return { ...el, zIndex: element.zIndex };
          return el;
        }),
      }));
      get().saveToHistory();
    }
  },

  saveAsTemplate: (name, description) => {
    const { elements, pageSettings } = get();
    const template: Template = {
      id: uuidv4(),
      name,
      description,
      pageSettings,
      elements,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set({ currentTemplate: template });
    return template;
  },

  loadTemplate: (template) => {
    set({
      elements: template.elements,
      pageSettings: template.pageSettings,
      currentTemplate: template,
      selectedElementId: null,
    });
    get().saveToHistory();
  },

  clearCanvas: () => {
    set({ elements: [], selectedElementId: null });
    get().saveToHistory();
  },

  setBulkData: (data) => set({ bulkData: data }),
  setFieldMappings: (mappings) => set({ fieldMappings: mappings }),

  saveToHistory: () => {
    const { elements, pageSettings, history, historyIndex } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({ elements: JSON.parse(JSON.stringify(elements)), pageSettings: { ...pageSettings } });
    if (newHistory.length > 50) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex > 0) {
      const prevState = history[historyIndex - 1];
      set({
        elements: prevState.elements,
        pageSettings: prevState.pageSettings,
        historyIndex: historyIndex - 1,
        selectedElementId: null,
      });
    }
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex < history.length - 1) {
      const nextState = history[historyIndex + 1];
      set({
        elements: nextState.elements,
        pageSettings: nextState.pageSettings,
        historyIndex: historyIndex + 1,
        selectedElementId: null,
      });
    }
  },
}));
