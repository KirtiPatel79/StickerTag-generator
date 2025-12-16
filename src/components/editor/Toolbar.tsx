import { useEditorStore } from '@/stores/editorStore';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Undo, Redo, Grid3X3, Magnet, Save, FileUp, LayoutGrid, Layers } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

const PAGE_PRESETS = [
  { name: '3" × 5"', width: 3, height: 5, unit: 'in' as const },
  { name: 'A6', width: 105, height: 148, unit: 'mm' as const },
  { name: 'A7', width: 74, height: 105, unit: 'mm' as const },
  { name: 'US Letter', width: 8.5, height: 11, unit: 'in' as const },
  { name: 'A4', width: 210, height: 297, unit: 'mm' as const },
  { name: '4" × 6"', width: 4, height: 6, unit: 'in' as const },
];

const TAG_PRESETS = [
  { name: 'Small Tag', width: 2, height: 3, unit: 'in' as const },
  { name: 'Medium Tag', width: 3, height: 4, unit: 'in' as const },
  { name: 'Large Tag', width: 4, height: 5, unit: 'in' as const },
  { name: 'Shelf Tag', width: 2.5, height: 1.5, unit: 'in' as const },
];

export const Toolbar = () => {
  const { showGrid, toggleGrid, snapToGrid, toggleSnapToGrid, undo, redo, history, historyIndex, pageSettings, setPageSettings, saveAsTemplate, loadTemplate, elements } = useEditorStore();
  const [templateName, setTemplateName] = useState('');
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const navigate = useNavigate();

  const handleSaveTemplate = () => {
    if (!templateName.trim()) { toast.error('Please enter a template name'); return; }
    const template = saveAsTemplate(templateName);
    const dataStr = JSON.stringify(template, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `${templateName.replace(/\s+/g, '_')}.json`);
    linkElement.click();
    toast.success('Template saved successfully!');
    setSaveDialogOpen(false);
    setTemplateName('');
  };

  const handleLoadTemplate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const template = JSON.parse(event.target?.result as string);
          loadTemplate(template);
          toast.success('Template loaded successfully!');
        } catch { toast.error('Invalid template file'); }
      };
      reader.readAsText(file);
    }
  };

  const handlePagePresetChange = (value: string) => {
    const preset = PAGE_PRESETS.find((p) => p.name === value);
    if (preset) setPageSettings({ width: preset.width, height: preset.height, unit: preset.unit });
  };

  const handleTagPresetChange = (value: string) => {
    const preset = TAG_PRESETS.find((p) => p.name === value);
    if (preset) {
      let tagW = preset.width;
      let tagH = preset.height;
      const presetUnit = preset.unit as string;
      const pageUnit = pageSettings.unit as string;
      if (presetUnit !== pageUnit) {
        if (presetUnit === 'in' && pageUnit === 'mm') { tagW = preset.width * 25.4; tagH = preset.height * 25.4; }
        else if (presetUnit === 'mm' && pageUnit === 'in') { tagW = preset.width / 25.4; tagH = preset.height / 25.4; }
      }
      setPageSettings({ tagWidth: tagW, tagHeight: tagH, tagGap: 0.1, showTagGrid: true });
    }
  };

  const handleOrientationToggle = () => {
    setPageSettings({ width: pageSettings.height, height: pageSettings.width, orientation: pageSettings.orientation === 'portrait' ? 'landscape' : 'portrait' });
  };

  // Calculate tag dimensions from columns/rows
  const handleColumnsChange = (cols: number) => {
    if (cols < 1) return;
    const gap = pageSettings.tagGap || 0;
    const marginLeft = pageSettings.margins?.left || 0;
    const marginRight = pageSettings.margins?.right || 0;
    const availableWidth = pageSettings.width - marginLeft - marginRight;
    const totalGapWidth = gap * (cols - 1);
    const tagWidth = (availableWidth - totalGapWidth) / cols;
    setPageSettings({ tagWidth: Math.max(0.1, tagWidth), showTagGrid: true });
  };

  const handleRowsChange = (rows: number) => {
    if (rows < 1) return;
    const gap = pageSettings.tagGap || 0;
    const marginTop = pageSettings.margins?.top || 0;
    const marginBottom = pageSettings.margins?.bottom || 0;
    const availableHeight = pageSettings.height - marginTop - marginBottom;
    const totalGapHeight = gap * (rows - 1);
    const tagHeight = (availableHeight - totalGapHeight) / rows;
    setPageSettings({ tagHeight: Math.max(0.1, tagHeight), showTagGrid: true });
  };

  // Calculate current columns/rows from tag dimensions (accounting for margins)
  const availableWidth = pageSettings.width - (pageSettings.margins?.left || 0) - (pageSettings.margins?.right || 0);
  const availableHeight = pageSettings.height - (pageSettings.margins?.top || 0) - (pageSettings.margins?.bottom || 0);
  const currentCols = pageSettings.tagWidth ? Math.floor(availableWidth / (pageSettings.tagWidth + (pageSettings.tagGap || 0))) : 1;
  const currentRows = pageSettings.tagHeight ? Math.floor(availableHeight / (pageSettings.tagHeight + (pageSettings.tagGap || 0))) : 1;

  return (
    <div className="h-11 border-b bg-card flex items-center px-3 gap-1.5">
      <div className="flex items-center gap-0.5">
        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={undo} disabled={historyIndex <= 0}><Undo className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Undo (Ctrl+Z)</TooltipContent></Tooltip>
        <Tooltip><TooltipTrigger asChild><Button variant="ghost" size="icon" className="h-7 w-7" onClick={redo} disabled={historyIndex >= history.length - 1}><Redo className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Redo (Ctrl+Y)</TooltipContent></Tooltip>
      </div>
      <Separator orientation="vertical" className="h-6" />
      <div className="flex items-center gap-1.5">
        <Select onValueChange={handlePagePresetChange}><SelectTrigger className="w-28 h-7 text-xs"><SelectValue placeholder="Page Size" /></SelectTrigger><SelectContent>{PAGE_PRESETS.map((preset) => <SelectItem key={preset.name} value={preset.name}>{preset.name}</SelectItem>)}</SelectContent></Select>
        <Select value={pageSettings.unit} onValueChange={(val: 'px' | 'in' | 'mm' | 'cm') => setPageSettings({ unit: val })}>
          <SelectTrigger className="w-14 h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="px">px</SelectItem>
            <SelectItem value="mm">mm</SelectItem>
            <SelectItem value="cm">cm</SelectItem>
            <SelectItem value="in">in</SelectItem>
          </SelectContent>
        </Select>
        <Select value={pageSettings.orientation} onValueChange={(val: 'portrait' | 'landscape') => setPageSettings({ width: pageSettings.height, height: pageSettings.width, orientation: val })}>
          <SelectTrigger className="w-28 h-7 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="portrait">Portrait</SelectItem>
            <SelectItem value="landscape">Landscape</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Separator orientation="vertical" className="h-6" />
      
      {/* Tag Grid Settings */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant={pageSettings.showTagGrid ? 'default' : 'outline'} size="sm" className="gap-1 h-7 text-xs px-2">
            <LayoutGrid className="h-3.5 w-3.5" />
            Tags
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80" align="start">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Show Tag Grid</Label>
              <Switch checked={pageSettings.showTagGrid || false} onCheckedChange={(checked) => setPageSettings({ showTagGrid: checked })} />
            </div>
            <div className="space-y-2">
              <Label>Tag Size Preset</Label>
              <Select onValueChange={handleTagPresetChange}><SelectTrigger><SelectValue placeholder="Select tag size" /></SelectTrigger><SelectContent>{TAG_PRESETS.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}</SelectContent></Select>
            </div>
            
            {/* Columns & Rows */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label className="text-xs">Columns</Label>
                <Input type="number" value={currentCols} onChange={(e) => handleColumnsChange(parseInt(e.target.value) || 1)} min={1} max={20} className="h-8" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Rows</Label>
                <Input type="number" value={currentRows} onChange={(e) => handleRowsChange(parseInt(e.target.value) || 1)} min={1} max={20} className="h-8" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-xs">Tag Unit</Label>
              <Select value={pageSettings.tagUnit || pageSettings.unit} onValueChange={(val: 'px' | 'in' | 'mm' | 'cm') => setPageSettings({ tagUnit: val })}>
                <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="px">Pixels (px)</SelectItem>
                  <SelectItem value="mm">Millimeters (mm)</SelectItem>
                  <SelectItem value="cm">Centimeters (cm)</SelectItem>
                  <SelectItem value="in">Inches (in)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1"><Label className="text-xs">Tag Width ({pageSettings.tagUnit || pageSettings.unit})</Label><Input type="number" value={pageSettings.tagWidth?.toFixed(2) || ''} onChange={(e) => setPageSettings({ tagWidth: parseFloat(e.target.value) || undefined })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} placeholder="Auto" className="h-8" /></div>
              <div className="space-y-1"><Label className="text-xs">Tag Height ({pageSettings.tagUnit || pageSettings.unit})</Label><Input type="number" value={pageSettings.tagHeight?.toFixed(2) || ''} onChange={(e) => setPageSettings({ tagHeight: parseFloat(e.target.value) || undefined })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} placeholder="Auto" className="h-8" /></div>
            </div>
            <div className="space-y-1"><Label className="text-xs">Gap ({pageSettings.tagUnit || pageSettings.unit})</Label><Input type="number" value={pageSettings.tagGap || 0} onChange={(e) => setPageSettings({ tagGap: parseFloat(e.target.value) || 0 })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.05} min={0} className="h-8" /></div>
            
            {/* Margins */}
            <div className="space-y-2">
              <Label className="text-xs font-medium">Margins ({pageSettings.tagUnit || pageSettings.unit})</Label>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Top</Label><Input type="number" value={pageSettings.margins?.top || 0} onChange={(e) => setPageSettings({ margins: { ...pageSettings.margins, top: parseFloat(e.target.value) || 0 } })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} min={0} className="h-7 text-xs" /></div>
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Bottom</Label><Input type="number" value={pageSettings.margins?.bottom || 0} onChange={(e) => setPageSettings({ margins: { ...pageSettings.margins, bottom: parseFloat(e.target.value) || 0 } })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} min={0} className="h-7 text-xs" /></div>
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Left</Label><Input type="number" value={pageSettings.margins?.left || 0} onChange={(e) => setPageSettings({ margins: { ...pageSettings.margins, left: parseFloat(e.target.value) || 0 } })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} min={0} className="h-7 text-xs" /></div>
                <div className="space-y-1"><Label className="text-[10px] text-muted-foreground">Right</Label><Input type="number" value={pageSettings.margins?.right || 0} onChange={(e) => setPageSettings({ margins: { ...pageSettings.margins, right: parseFloat(e.target.value) || 0 } })} step={(pageSettings.tagUnit || pageSettings.unit) === 'px' ? 1 : 0.1} min={0} className="h-7 text-xs" /></div>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      
      <Separator orientation="vertical" className="h-6" />
      <div className="flex items-center gap-0.5">
        <Tooltip><TooltipTrigger asChild><Button variant={showGrid ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={toggleGrid}><Grid3X3 className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Toggle Grid</TooltipContent></Tooltip>
        <Tooltip><TooltipTrigger asChild><Button variant={snapToGrid ? 'default' : 'ghost'} size="icon" className="h-7 w-7" onClick={toggleSnapToGrid}><Magnet className="h-3.5 w-3.5" /></Button></TooltipTrigger><TooltipContent>Snap to Grid</TooltipContent></Tooltip>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-1.5">
        <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
          <DialogTrigger asChild><Button variant="outline" size="sm" className="h-7 text-xs" disabled={elements.length === 0}><Save className="h-3.5 w-3.5 mr-1.5" />Save</Button></DialogTrigger>
          <DialogContent><DialogHeader><DialogTitle>Save Template</DialogTitle></DialogHeader><div className="space-y-4 pt-4"><div className="space-y-2"><Label>Template Name</Label><Input value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="My Offer Tag Template" /></div><Button onClick={handleSaveTemplate} className="w-full">Save as JSON</Button></div></DialogContent>
        </Dialog>
        <div className="relative"><input type="file" accept=".json" onChange={handleLoadTemplate} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" /><Button variant="outline" size="sm" className="h-7 text-xs"><FileUp className="h-3.5 w-3.5 mr-1.5" />Load</Button></div>
        <Separator orientation="vertical" className="h-6" />
        <Button variant="default" size="sm" className="h-7 text-xs" onClick={() => navigate('/generate')}><Layers className="h-3.5 w-3.5 mr-1.5" />Generate</Button>
      </div>
    </div>
  );
};
