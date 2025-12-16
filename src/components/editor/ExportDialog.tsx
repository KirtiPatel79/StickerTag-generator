import { useState } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useEditorStore } from '@/stores/editorStore';
import { Loader2, Download } from 'lucide-react';
import { toast } from 'sonner';

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DPI_OPTIONS = [
  { value: 72, label: '72 DPI (Web)' },
  { value: 150, label: '150 DPI (Draft)' },
  { value: 300, label: '300 DPI (Print)' },
];

export const ExportDialog = ({ open, onOpenChange }: ExportDialogProps) => {
  const { pageSettings, elements } = useEditorStore();
  const [isExporting, setIsExporting] = useState(false);
  const [settings, setSettings] = useState({
    format: 'pdf' as 'pdf' | 'png' | 'jpg',
    quality: 0.92,
    dpi: 300,
    includeCropMarks: false,
    includeBleed: false,
  });

  const handleExport = async () => {
    if (elements.length === 0) { toast.error('No elements to export'); return; }
    setIsExporting(true);
    try {
      const canvas = document.getElementById('editor-canvas');
      if (!canvas) throw new Error('Canvas not found');
      const scale = settings.dpi / 96;
      const canvasImage = await html2canvas(canvas, { scale, useCORS: true, allowTaint: true, backgroundColor: pageSettings.backgroundColor });

      if (settings.format === 'pdf') {
        const widthMm = pageSettings.unit === 'mm' ? pageSettings.width : pageSettings.unit === 'in' ? pageSettings.width * 25.4 : pageSettings.width * 0.264583;
        const heightMm = pageSettings.unit === 'mm' ? pageSettings.height : pageSettings.unit === 'in' ? pageSettings.height * 25.4 : pageSettings.height * 0.264583;
        const orientation = pageSettings.orientation === 'landscape' ? 'l' : 'p';
        const pdf = new jsPDF({ orientation, unit: 'mm', format: [widthMm, heightMm] });
        const imgData = canvasImage.toDataURL('image/jpeg', settings.quality);
        if (settings.includeCropMarks) {
          const markLength = 5;
          const markOffset = 3;
          pdf.setLineWidth(0.25);
          pdf.setDrawColor(0, 0, 0);
          pdf.line(0, markOffset, markLength, markOffset);
          pdf.line(markOffset, 0, markOffset, markLength);
          pdf.line(widthMm - markLength, markOffset, widthMm, markOffset);
          pdf.line(widthMm - markOffset, 0, widthMm - markOffset, markLength);
          pdf.line(0, heightMm - markOffset, markLength, heightMm - markOffset);
          pdf.line(markOffset, heightMm - markLength, markOffset, heightMm);
          pdf.line(widthMm - markLength, heightMm - markOffset, widthMm, heightMm - markOffset);
          pdf.line(widthMm - markOffset, heightMm - markLength, widthMm - markOffset, heightMm);
        }
        pdf.addImage(imgData, 'JPEG', 0, 0, widthMm, heightMm);
        pdf.save('offer-tag.pdf');
        toast.success('PDF exported successfully!');
      } else {
        const imgType = settings.format === 'png' ? 'image/png' : 'image/jpeg';
        const imgData = canvasImage.toDataURL(imgType, settings.quality);
        const link = document.createElement('a');
        link.download = `offer-tag.${settings.format}`;
        link.href = imgData;
        link.click();
        toast.success(`${settings.format.toUpperCase()} exported successfully!`);
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Export Settings</DialogTitle></DialogHeader>
        <div className="space-y-6 pt-4">
          <div className="space-y-2">
            <Label>Export Format</Label>
            <RadioGroup value={settings.format} onValueChange={(value) => setSettings({ ...settings, format: value as any })} className="flex gap-4">
              <div className="flex items-center space-x-2"><RadioGroupItem value="pdf" id="pdf" /><Label htmlFor="pdf" className="cursor-pointer">PDF</Label></div>
              <div className="flex items-center space-x-2"><RadioGroupItem value="png" id="png" /><Label htmlFor="png" className="cursor-pointer">PNG</Label></div>
              <div className="flex items-center space-x-2"><RadioGroupItem value="jpg" id="jpg" /><Label htmlFor="jpg" className="cursor-pointer">JPG</Label></div>
            </RadioGroup>
          </div>
          <div className="space-y-2">
            <Label>Resolution</Label>
            <Select value={String(settings.dpi)} onValueChange={(value) => setSettings({ ...settings, dpi: parseInt(value) })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{DPI_OPTIONS.map((option) => <SelectItem key={option.value} value={String(option.value)}>{option.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Quality: {Math.round(settings.quality * 100)}%</Label>
            <Slider value={[settings.quality]} onValueChange={([value]) => setSettings({ ...settings, quality: value })} min={0.5} max={1} step={0.01} />
          </div>
          {settings.format === 'pdf' && (
            <>
              <div className="flex items-center justify-between">
                <Label htmlFor="crop-marks">Include Crop Marks</Label>
                <Switch id="crop-marks" checked={settings.includeCropMarks} onCheckedChange={(checked) => setSettings({ ...settings, includeCropMarks: checked })} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="bleed">Include Bleed Area</Label>
                <Switch id="bleed" checked={settings.includeBleed} onCheckedChange={(checked) => setSettings({ ...settings, includeBleed: checked })} />
              </div>
            </>
          )}
          <Button onClick={handleExport} className="w-full" disabled={isExporting}>
            {isExporting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Exporting...</> : <><Download className="h-4 w-4 mr-2" />Export {settings.format.toUpperCase()}</>}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
