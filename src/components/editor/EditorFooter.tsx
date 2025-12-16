import { useRef } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Minus, Plus, Maximize, ChevronDown } from 'lucide-react';

const DPI = 96;

const unitToPx = (value: number, unit: 'px' | 'in' | 'mm' | 'cm'): number => {
  switch (unit) {
    case 'in': return value * DPI;
    case 'mm': return (value / 25.4) * DPI;
    case 'cm': return (value / 2.54) * DPI;
    default: return value;
  }
};

const formatSize = (pxValue: number, unit: 'px' | 'in' | 'mm' | 'cm') => {
  switch (unit) {
    case 'in': return (pxValue / DPI).toFixed(2);
    case 'mm': return ((pxValue / DPI) * 25.4).toFixed(1);
    case 'cm': return ((pxValue / DPI) * 2.54).toFixed(2);
    default: return Math.round(pxValue);
  }
};

interface EditorFooterProps {
  canvasContainerRef: React.RefObject<HTMLDivElement>;
}

export const EditorFooter = ({ canvasContainerRef }: EditorFooterProps) => {
  const { zoom, setZoom, pageSettings } = useEditorStore();

  const canvasWidth = unitToPx(pageSettings.width, pageSettings.unit);
  const canvasHeight = unitToPx(pageSettings.height, pageSettings.unit);

  // Calculate tag info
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

  const zoomPresets = [25, 50, 75, 100, 125, 150, 200];
  
  const zoomIn = () => setZoom(Math.min(400, zoom + 10));
  const zoomOut = () => setZoom(Math.max(10, zoom - 10));
  
  const fitToScreen = () => {
    if (canvasContainerRef.current) {
      const containerWidth = canvasContainerRef.current.clientWidth - 96;
      const containerHeight = canvasContainerRef.current.clientHeight - 96;
      const scaleX = containerWidth / canvasWidth;
      const scaleY = containerHeight / canvasHeight;
      const newZoom = Math.min(scaleX, scaleY) * 100;
      setZoom(Math.round(Math.min(400, Math.max(10, newZoom))));
    }
  };

  const fitToWidth = () => {
    if (canvasContainerRef.current) {
      const containerWidth = canvasContainerRef.current.clientWidth - 96;
      const newZoom = (containerWidth / canvasWidth) * 100;
      setZoom(Math.round(Math.min(400, Math.max(10, newZoom))));
    }
  };

  const fitToHeight = () => {
    if (canvasContainerRef.current) {
      const containerHeight = canvasContainerRef.current.clientHeight - 96;
      const newZoom = (containerHeight / canvasHeight) * 100;
      setZoom(Math.round(Math.min(400, Math.max(10, newZoom))));
    }
  };

  return (
    <div className="h-8 border-t bg-card flex items-center px-3 gap-3 shrink-0">
      {/* Page Dimensions */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="font-medium">Page:</span>
        <span>{formatSize(canvasWidth, pageSettings.unit)} × {formatSize(canvasHeight, pageSettings.unit)} {pageSettings.unit}</span>
      </div>

      {/* Tag Info */}
      {pageSettings.showTagGrid && pageSettings.tagWidth && pageSettings.tagHeight && (
        <>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className="font-medium">Tags:</span>
            <span>{totalTags} ({tagsPerRow} × {tagsPerCol})</span>
          </div>
        </>
      )}

      <div className="flex-1" />

      {/* Zoom Controls */}
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomOut} disabled={zoom <= 10}>
          <Minus className="h-3 w-3" />
        </Button>
        <Slider
          value={[zoom]}
          onValueChange={(val) => setZoom(val[0])}
          min={10}
          max={400}
          step={5}
          className="w-24"
        />
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomIn} disabled={zoom >= 400}>
          <Plus className="h-3 w-3" />
        </Button>
        
        {/* Zoom dropdown with presets */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-0.5 min-w-[50px] h-6 px-1.5 text-xs font-medium hover:bg-accent rounded transition-colors">
              {zoom}%
              <ChevronDown className="h-2.5 w-2.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[120px]">
            {zoomPresets.map((preset) => (
              <DropdownMenuItem key={preset} onClick={() => setZoom(preset)} className="text-xs">
                {preset}%
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={fitToScreen} className="text-xs">Fit to page</DropdownMenuItem>
            <DropdownMenuItem onClick={fitToWidth} className="text-xs">Fit to width</DropdownMenuItem>
            <DropdownMenuItem onClick={fitToHeight} className="text-xs">Fit to height</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        <div className="w-px h-4 bg-border" />
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={fitToScreen} title="Fit to page">
          <Maximize className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};
