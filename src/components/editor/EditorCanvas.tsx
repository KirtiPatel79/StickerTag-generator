import { useCallback, useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

const DPI = 96;

const unitToPx = (value: number, unit: 'px' | 'in' | 'mm' | 'cm'): number => {
  switch (unit) {
    case 'in': return value * DPI;
    case 'mm': return (value / 25.4) * DPI;
    case 'cm': return (value / 2.54) * DPI;
    default: return value;
  }
};

// Simple barcode renderer
const renderBarcode = (value: string, width: number, height: number) => {
  const bars: JSX.Element[] = [];
  const barWidth = Math.max(1, width / (value.length * 11 + 35));
  let x = 10;
  
  // Start pattern
  [1, 0, 1].forEach((b, i) => {
    if (b) bars.push(<rect key={`s${i}`} x={x} y={0} width={barWidth} height={height * 0.9} fill="#000" />);
    x += barWidth;
  });
  
  // Data bars (simplified)
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    for (let j = 0; j < 7; j++) {
      if ((code >> j) & 1) {
        bars.push(<rect key={`d${i}-${j}`} x={x} y={0} width={barWidth} height={height * 0.85} fill="#000" />);
      }
      x += barWidth;
    }
    x += barWidth * 2;
  }
  
  // End pattern
  [1, 0, 1].forEach((b, i) => {
    if (b) bars.push(<rect key={`e${i}`} x={x} y={0} width={barWidth} height={height * 0.9} fill="#000" />);
    x += barWidth;
  });
  
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect x={0} y={0} width={width} height={height} fill="#fff" />
      {bars}
      <text x={width / 2} y={height - 2} textAnchor="middle" fontSize={Math.min(12, height * 0.15)} fill="#000">
        {value}
      </text>
    </svg>
  );
};

// Simple QR code renderer
const renderQRCode = (value: string, size: number) => {
  const cells: JSX.Element[] = [];
  const gridSize = 21;
  const cellSize = size / gridSize;
  const hash = value.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const isCorner = (row < 7 && col < 7) || (row < 7 && col >= gridSize - 7) || (row >= gridSize - 7 && col < 7);
      const isCornerInner = (row >= 2 && row < 5 && col >= 2 && col < 5) ||
                           (row >= 2 && row < 5 && col >= gridSize - 5 && col < gridSize - 2) ||
                           (row >= gridSize - 5 && row < gridSize - 2 && col >= 2 && col < 5);
      const isCornerBorder = isCorner && !isCornerInner && 
                            ((row < 7 && col < 7 && (row === 0 || row === 6 || col === 0 || col === 6)) ||
                             (row < 7 && col >= gridSize - 7 && (row === 0 || row === 6 || col === gridSize - 7 || col === gridSize - 1)) ||
                             (row >= gridSize - 7 && col < 7 && (row === gridSize - 7 || row === gridSize - 1 || col === 0 || col === 6)));
      
      const shouldFill = isCornerBorder || isCornerInner || 
                        (!isCorner && ((hash * (row + 1) * (col + 1)) % 3 === 0));
      
      if (shouldFill) {
        cells.push(
          <rect key={`${row}-${col}`} x={col * cellSize} y={row * cellSize} width={cellSize} height={cellSize} fill="#000" />
        );
      }
    }
  }
  
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect x={0} y={0} width={size} height={size} fill="#fff" />
      {cells}
    </svg>
  );
};

// Arrow shape SVG
const ArrowShape = ({ fill, stroke, strokeWidth }: { fill: string; stroke?: string; strokeWidth?: number }) => (
  <svg width="100%" height="100%" viewBox="0 0 100 60" preserveAspectRatio="none">
    <polygon points="0,10 70,10 70,0 100,30 70,60 70,50 0,50" fill={fill} stroke={stroke || 'none'} strokeWidth={strokeWidth || 0} />
  </svg>
);

// Star shape SVG
const StarShape = ({ fill, stroke, strokeWidth }: { fill: string; stroke?: string; strokeWidth?: number }) => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
    <polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill={fill} stroke={stroke || 'none'} strokeWidth={strokeWidth || 0} />
  </svg>
);

// Hexagon shape SVG
const HexagonShape = ({ fill, stroke, strokeWidth }: { fill: string; stroke?: string; strokeWidth?: number }) => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
    <polygon points="50,5 95,27 95,73 50,95 5,73 5,27" fill={fill} stroke={stroke || 'none'} strokeWidth={strokeWidth || 0} />
  </svg>
);

// Diamond shape SVG
const DiamondShape = ({ fill, stroke, strokeWidth }: { fill: string; stroke?: string; strokeWidth?: number }) => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
    <polygon points="50,5 95,50 50,95 5,50" fill={fill} stroke={stroke || 'none'} strokeWidth={strokeWidth || 0} />
  </svg>
);

// Ribbon shape SVG
const RibbonShape = ({ fill, stroke, strokeWidth, text }: { fill: string; stroke?: string; strokeWidth?: number; text?: string }) => (
  <svg width="100%" height="100%" viewBox="0 0 120 40" preserveAspectRatio="none">
    <polygon points="10,0 110,0 120,20 110,40 10,40 0,20" fill={fill} stroke={stroke || 'none'} strokeWidth={strokeWidth || 0} />
    {text && <text x="60" y="26" textAnchor="middle" fill="#fff" fontWeight="bold" fontSize="14">{text}</text>}
  </svg>
);

export interface EditorCanvasRef {
  containerRef: React.RefObject<HTMLDivElement>;
}

export const EditorCanvas = forwardRef<EditorCanvasRef>((_, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const { elements, selectedElementId, pageSettings, zoom, setZoom, showGrid, snapToGrid, gridSize, selectElement, updateElement, deleteElement } = useEditorStore();

  useImperativeHandle(ref, () => ({
    containerRef
  }));

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [isRotating, setIsRotating] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeHandle, setResizeHandle] = useState<string | null>(null);
  const [initialElement, setInitialElement] = useState<any>(null);
  const [rotationCenter, setRotationCenter] = useState({ x: 0, y: 0 });

  const canvasWidth = unitToPx(pageSettings.width, pageSettings.unit);
  const canvasHeight = unitToPx(pageSettings.height, pageSettings.unit);

  // Calculate tag grid with margins
  const tagUnit = pageSettings.tagUnit || pageSettings.unit;
  const marginTop = unitToPx(pageSettings.margins?.top || 0, tagUnit);
  const marginRight = unitToPx(pageSettings.margins?.right || 0, tagUnit);
  const marginBottom = unitToPx(pageSettings.margins?.bottom || 0, tagUnit);
  const marginLeft = unitToPx(pageSettings.margins?.left || 0, tagUnit);
  
  const availableWidth = canvasWidth - marginLeft - marginRight;
  const availableHeight = canvasHeight - marginTop - marginBottom;
  const tagWidth = pageSettings.tagWidth ? unitToPx(pageSettings.tagWidth, tagUnit) : availableWidth;
  const tagHeight = pageSettings.tagHeight ? unitToPx(pageSettings.tagHeight, tagUnit) : availableHeight;
  const tagGap = pageSettings.tagGap ? unitToPx(pageSettings.tagGap, tagUnit) : 0;
  
  const tagsPerRow = pageSettings.tagWidth ? Math.floor(availableWidth / (tagWidth + tagGap)) : 1;
  const tagsPerCol = pageSettings.tagHeight ? Math.floor(availableHeight / (tagHeight + tagGap)) : 1;
  const totalTags = tagsPerRow * tagsPerCol;

  const handleElementMouseDown = (e: React.MouseEvent, element: any) => {
    e.stopPropagation();
    selectElement(element.id);
    if (element.locked) return; // Allow selection but prevent dragging
    setIsDragging(true);
    const scale = zoom / 100;
    setDragStart({ x: e.clientX - element.x * scale, y: e.clientY - element.y * scale });
  };

  const handleResizeMouseDown = (e: React.MouseEvent, handle: string) => {
    e.stopPropagation();
    const element = elements.find((el) => el.id === selectedElementId);
    if (element) {
      setInitialElement({ ...element });
      setIsResizing(true);
      setResizeHandle(handle);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleRotateMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    const element = elements.find((el) => el.id === selectedElementId);
    if (element && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const scale = zoom / 100;
      const centerX = rect.left + (element.x + element.width / 2) * scale;
      const centerY = rect.top + (element.y + element.height / 2) * scale;
      setRotationCenter({ x: centerX, y: centerY });
      setInitialElement({ ...element });
      setIsRotating(true);
    }
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!selectedElementId) return;
    const element = elements.find((el) => el.id === selectedElementId);
    if (!element) return;
    const scale = zoom / 100;

    if (isDragging) {
      let newX = (e.clientX - dragStart.x) / scale;
      let newY = (e.clientY - dragStart.y) / scale;
      if (snapToGrid) {
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }
      updateElement(selectedElementId, { x: newX, y: newY });
    }

    if (isResizing && resizeHandle && initialElement) {
      const deltaX = (e.clientX - dragStart.x) / scale;
      const deltaY = (e.clientY - dragStart.y) / scale;
      let updates: any = {};

      switch (resizeHandle) {
        case 'se': updates = { width: Math.max(20, initialElement.width + deltaX), height: Math.max(20, initialElement.height + deltaY) }; break;
        case 'sw': updates = { x: initialElement.x + deltaX, width: Math.max(20, initialElement.width - deltaX), height: Math.max(20, initialElement.height + deltaY) }; break;
        case 'ne': updates = { y: initialElement.y + deltaY, width: Math.max(20, initialElement.width + deltaX), height: Math.max(20, initialElement.height - deltaY) }; break;
        case 'nw': updates = { x: initialElement.x + deltaX, y: initialElement.y + deltaY, width: Math.max(20, initialElement.width - deltaX), height: Math.max(20, initialElement.height - deltaY) }; break;
        case 'e': updates = { width: Math.max(20, initialElement.width + deltaX) }; break;
        case 'w': updates = { x: initialElement.x + deltaX, width: Math.max(20, initialElement.width - deltaX) }; break;
        case 'n': updates = { y: initialElement.y + deltaY, height: Math.max(20, initialElement.height - deltaY) }; break;
        case 's': updates = { height: Math.max(20, initialElement.height + deltaY) }; break;
      }

      if (snapToGrid) {
        if (updates.width) updates.width = Math.round(updates.width / gridSize) * gridSize;
        if (updates.height) updates.height = Math.round(updates.height / gridSize) * gridSize;
        if (updates.x) updates.x = Math.round(updates.x / gridSize) * gridSize;
        if (updates.y) updates.y = Math.round(updates.y / gridSize) * gridSize;
      }
      updateElement(selectedElementId, updates);
    }

    if (isRotating && initialElement) {
      const angle = Math.atan2(e.clientY - rotationCenter.y, e.clientX - rotationCenter.x);
      let degrees = (angle * 180 / Math.PI) + 90; // +90 because handle is at bottom
      // Snap to 15 degree increments when holding shift or always for cleaner rotation
      degrees = Math.round(degrees / 15) * 15;
      updateElement(selectedElementId, { rotation: degrees });
    }
  }, [isDragging, isResizing, isRotating, selectedElementId, dragStart, elements, zoom, snapToGrid, gridSize, updateElement, resizeHandle, initialElement, rotationCenter]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizing(false);
    setIsRotating(false);
    setResizeHandle(null);
    setInitialElement(null);
  }, []);

  useEffect(() => {
    if (isDragging || isResizing || isRotating) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, isRotating, handleMouseMove, handleMouseUp]);

  // Mouse wheel zoom with Ctrl/Cmd
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -10 : 10;
        setZoom(Math.min(400, Math.max(10, zoom + delta)));
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [zoom, setZoom]);

  // Arrow key movement for selected element
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedElementId) return;
      const element = elements.find(el => el.id === selectedElementId);
      if (!element || element.locked) return;

      const step = e.shiftKey ? 10 : 1; // Hold Shift for larger steps
      let updates: { x?: number; y?: number } | null = null;

      switch (e.key) {
        case 'ArrowUp':
          updates = { y: element.y - step };
          break;
        case 'ArrowDown':
          updates = { y: element.y + step };
          break;
        case 'ArrowLeft':
          updates = { x: element.x - step };
          break;
        case 'ArrowRight':
          updates = { x: element.x + step };
          break;
      }

      if (updates) {
        e.preventDefault();
        updateElement(selectedElementId, updates);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElementId, elements, updateElement]);

  const renderElement = (element: any) => {
    const isSelected = selectedElementId === element.id;
    const baseStyles: React.CSSProperties = {
      position: 'absolute',
      left: element.x,
      top: element.y,
      width: element.width,
      height: element.height,
      transform: `rotate(${element.rotation}deg)`,
      opacity: element.opacity,
      cursor: element.locked ? 'not-allowed' : 'move',
      zIndex: element.zIndex,
    };

    const renderContent = () => {
      switch (element.type) {
        case 'text':
          return (
            <div style={{
              fontFamily: element.fontFamily || 'Arial',
              fontSize: element.fontSize || 16,
              fontWeight: element.fontWeight || 'normal',
              fontStyle: element.fontStyle || 'normal',
              textAlign: (element.textAlign as any) || 'left',
              color: element.textColor || '#000000',
              letterSpacing: element.letterSpacing || 0,
              lineHeight: element.lineHeight ? `${element.lineHeight}` : 'normal',
              width: '100%', height: '100%', overflow: 'hidden',
              display: 'flex', alignItems: 'center',
              justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
            }}>
              {element.isPlaceholder ? `{{${element.placeholderKey || 'text'}}}` : element.text}
            </div>
          );
        case 'shape':
          const fillColor = element.isTransparent ? 'transparent' : (element.fill || '#3b82f6');
          
          if (element.shapeType === 'circle') {
            return <div style={{ width: '100%', height: '100%', borderRadius: '50%', backgroundColor: fillColor, border: element.stroke ? `${element.strokeWidth || 1}px solid ${element.stroke}` : 'none' }} />;
          }
          if (element.shapeType === 'arrow') {
            return <ArrowShape fill={fillColor} stroke={element.stroke} strokeWidth={element.strokeWidth} />;
          }
          if (element.shapeType === 'star') {
            return <StarShape fill={fillColor} stroke={element.stroke} strokeWidth={element.strokeWidth} />;
          }
          if (element.shapeType === 'hexagon') {
            return <HexagonShape fill={fillColor} stroke={element.stroke} strokeWidth={element.strokeWidth} />;
          }
          if (element.shapeType === 'diamond') {
            return <DiamondShape fill={fillColor} stroke={element.stroke} strokeWidth={element.strokeWidth} />;
          }
          if (element.shapeType === 'ribbon') {
            return <RibbonShape fill={fillColor} stroke={element.stroke} strokeWidth={element.strokeWidth} text={element.text} />;
          }
          if (element.shapeType === 'badge') {
            return (
              <div style={{
                width: '100%', height: '100%', backgroundColor: fillColor,
                borderRadius: element.cornerRadius || 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#ffffff', fontWeight: 'bold', fontSize: element.fontSize || 14,
                border: element.stroke ? `${element.strokeWidth || 1}px solid ${element.stroke}` : 'none',
              }}>
                {element.text || 'OFFER'}
              </div>
            );
          }
          if (element.shapeType === 'custom' && element.svgPath) {
            return (
              <svg width="100%" height="100%" viewBox={element.svgViewBox || '0 0 100 100'} preserveAspectRatio="xMidYMid meet">
                <path d={element.svgPath} fill={fillColor} stroke={element.stroke || 'none'} strokeWidth={element.strokeWidth || 0} />
              </svg>
            );
          }
          if (element.shapeType === 'customFull' && element.svgContent) {
            return (
              <svg 
                width="100%" 
                height="100%" 
                viewBox={element.svgViewBox || '0 0 100 100'} 
                preserveAspectRatio="xMidYMid meet"
                dangerouslySetInnerHTML={{ __html: element.svgContent }}
              />
            );
          }
          return <div style={{ width: '100%', height: '100%', backgroundColor: fillColor, borderRadius: element.cornerRadius || 0, border: element.stroke ? `${element.strokeWidth || 1}px solid ${element.stroke}` : 'none' }} />;
        case 'price':
          const isCrossStyle = element.strikethroughStyle === 'cross';
          const priceText = `${element.currency || '$'}${element.isPlaceholder ? `{{${element.placeholderKey || 'price'}}}` : element.price}`;
          return (
            <div style={{
              fontFamily: element.fontFamily || 'Arial', fontSize: element.fontSize || 24, fontWeight: 'bold',
              color: element.textColor || '#000000', width: '100%', height: '100%', display: 'flex',
              alignItems: 'center',
              justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
              letterSpacing: element.letterSpacing || 0,
            }}>
              <span style={{ 
                position: 'relative',
                textDecoration: element.showStrikethrough && !isCrossStyle ? 'line-through' : 'none',
              }}>
                {priceText}
                {element.showStrikethrough && isCrossStyle && (
                  <svg 
                    style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
                    viewBox="0 0 100 100" 
                    preserveAspectRatio="none"
                  >
                    <line x1="0" y1="0" x2="100" y2="100" stroke="#ef4444" strokeWidth="8" />
                    <line x1="100" y1="0" x2="0" y2="100" stroke="#ef4444" strokeWidth="8" />
                  </svg>
                )}
              </span>
            </div>
          );
        case 'image':
          return element.src ? (
            <img src={element.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} draggable={false} />
          ) : (
            <div style={{ width: '100%', height: '100%', backgroundColor: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #ccc' }}>Image</div>
          );
        case 'date':
          return (
            <div style={{
              fontFamily: element.fontFamily || 'Arial', fontSize: element.fontSize || 12, color: element.textColor || '#ffffff',
              width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
              backgroundColor: element.fill || '#000000', borderRadius: element.cornerRadius || 4,
              border: element.stroke ? `${element.strokeWidth || 1}px solid ${element.stroke}` : 'none',
            }}>
              {element.isPlaceholder ? `{{${element.placeholderKey || 'date'}}}` : (element.text || 'Valid Till: {{date}}')}
            </div>
          );
        case 'barcode':
          return (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
              {renderBarcode(element.barcodeValue || '123456789', element.width, element.height)}
            </div>
          );
        case 'qrcode':
          return (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' }}>
              {renderQRCode(element.barcodeValue || 'https://example.com', Math.min(element.width, element.height))}
            </div>
          );
        default:
          return null;
      }
    };

    return (
      <div key={element.id} style={baseStyles} className="select-none" onMouseDown={(e) => handleElementMouseDown(e, element)}>
        {renderContent()}
        {isSelected && (
          <>
            {/* Canva-style selection border */}
            <div className="absolute inset-0 border-2 border-violet-500 pointer-events-none" style={{ margin: -2 }} />
            
            {/* Size indicator - thin like Canva */}
            <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 bg-violet-500 text-white text-[9px] px-1.5 py-px rounded-sm whitespace-nowrap z-50 font-medium">
              {Math.round(element.width)} × {Math.round(element.height)}
            </div>
            
            {!element.locked && (
              <>
                {/* Delete button */}
                <button
                  className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-destructive flex items-center justify-center z-50 hover:bg-destructive/90"
                  onClick={(e) => { e.stopPropagation(); deleteElement(element.id); }}
                >
                  <X className="h-2.5 w-2.5 text-destructive-foreground" />
                </button>
                
                {/* Corner resize handles - Canva style circles */}
                {['nw', 'ne', 'sw', 'se'].map((handle) => (
                  <div
                    key={handle}
                    className={cn(
                      'absolute w-3 h-3 rounded-full bg-white border-2 border-violet-500 z-40',
                      handle === 'nw' && 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nw-resize',
                      handle === 'ne' && 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-ne-resize',
                      handle === 'sw' && 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-sw-resize',
                      handle === 'se' && 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-se-resize'
                    )}
                    onMouseDown={(e) => handleResizeMouseDown(e, handle)}
                  />
                ))}
                
                {/* Edge resize handles - thin lines */}
                {['n', 'e', 'w'].map((handle) => (
                  <div
                    key={handle}
                    className={cn(
                      'absolute bg-violet-500 z-30',
                      handle === 'n' && 'h-0.5 w-6 left-1/2 -translate-x-1/2 top-0 -translate-y-1/2 cursor-n-resize',
                      handle === 'e' && 'w-0.5 h-6 right-0 translate-x-1/2 top-1/2 -translate-y-1/2 cursor-e-resize',
                      handle === 'w' && 'w-0.5 h-6 left-0 -translate-x-1/2 top-1/2 -translate-y-1/2 cursor-w-resize'
                    )}
                    onMouseDown={(e) => handleResizeMouseDown(e, handle)}
                  />
                ))}
                
                {/* Rotation handle - Canva style */}
                <div className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-full flex flex-col items-center">
                  <div className="w-0.5 h-5 bg-violet-500" />
                  <div 
                    className="w-4 h-4 rounded-full bg-white border-2 border-violet-500 cursor-grab active:cursor-grabbing hover:bg-violet-100"
                    onMouseDown={handleRotateMouseDown}
                  />
                </div>
              </>
            )}
          </>
        )}
        {element.isPlaceholder && (
          <div className="absolute -top-5 left-0 text-xs bg-violet-500 text-white px-1 rounded">
            Placeholder
          </div>
        )}
      </div>
    );
  };

  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  // Render tag grid overlay
  const renderTagGrid = () => {
    if (!pageSettings.showTagGrid || !pageSettings.tagWidth || !pageSettings.tagHeight) return null;
    
    const grids: JSX.Element[] = [];
    for (let row = 0; row < tagsPerCol; row++) {
      for (let col = 0; col < tagsPerRow; col++) {
        const x = marginLeft + col * (tagWidth + tagGap);
        const y = marginTop + row * (tagHeight + tagGap);
        grids.push(
          <div
            key={`${row}-${col}`}
            className="absolute border border-dashed border-muted-foreground/30 pointer-events-none"
            style={{ left: x, top: y, width: tagWidth, height: tagHeight }}
          >
            <span className="absolute top-0.5 left-0.5 text-[8px] text-muted-foreground/50 font-medium">{row * tagsPerRow + col + 1}</span>
          </div>
        );
      }
    }
    return grids;
  };

  const scaledWidth = canvasWidth * (zoom / 100);
  const scaledHeight = canvasHeight * (zoom / 100);
  const padding = 48;

  return (
    <div 
      ref={containerRef} 
      className="flex-1 overflow-auto relative bg-muted/50" 
      style={{ minHeight: 0 }}
    >
      <div 
        style={{ 
          width: scaledWidth + padding * 2, 
          height: scaledHeight + padding * 2,
          minWidth: '100%',
          minHeight: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          ref={canvasRef}
          id="editor-canvas"
          className="relative rounded-sm"
          style={{
            width: canvasWidth, 
            height: canvasHeight, 
            backgroundColor: pageSettings.backgroundColor,
            transform: `scale(${zoom / 100})`, 
            transformOrigin: 'center center',
            backgroundImage: showGrid ? `linear-gradient(to right, rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.08) 1px, transparent 1px)` : 'none',
            backgroundSize: showGrid ? `${gridSize * (100 / zoom)}px ${gridSize * (100 / zoom)}px` : 'auto',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(0,0,0,0.05)',
            flexShrink: 0,
          }}
          onClick={(e) => { if (e.target === canvasRef.current) selectElement(null); }}
        >
          {renderTagGrid()}
          {sortedElements.map(renderElement)}
        </div>
      </div>
    </div>
  );
});

EditorCanvas.displayName = 'EditorCanvas';
