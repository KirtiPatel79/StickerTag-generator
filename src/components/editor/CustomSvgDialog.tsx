import { useState } from 'react';
import { Code } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useEditorStore } from '@/stores/editorStore';
import { toast } from 'sonner';

const svgExamples = [
  { name: 'Heart', viewBox: '0 0 24 24', path: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' },
  { name: 'Lightning', viewBox: '0 0 24 24', path: 'M7 2v11h3v9l7-12h-4l4-8z' },
  { name: 'Shield', viewBox: '0 0 24 24', path: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z' },
  { name: 'Flame', viewBox: '0 0 24 24', path: 'M13.5.67s.74 2.65.74 4.8c0 2.06-1.35 3.73-3.41 3.73-2.07 0-3.63-1.67-3.63-3.73l.03-.36C5.21 7.51 4 10.62 4 14c0 4.42 3.58 8 8 8s8-3.58 8-8C20 8.61 17.41 3.8 13.5.67zM11.71 19c-1.78 0-3.22-1.4-3.22-3.14 0-1.62 1.05-2.76 2.81-3.12 1.77-.36 3.6-1.21 4.62-2.58.39 1.29.59 2.65.59 4.04 0 2.65-2.15 4.8-4.8 4.8z' },
  { name: 'Tag Badge', viewBox: '0 0 100 40', path: 'M5 0h70l20 20-20 20H5a5 5 0 01-5-5V5a5 5 0 015-5z' },
  { name: 'Burst', viewBox: '0 0 100 100', path: 'M50 0L58 35L95 27L65 50L95 73L58 65L50 100L42 65L5 73L35 50L5 27L42 35Z' },
];

const fullSvgExamples = [
  {
    name: 'Exclusive Offer',
    width: 300,
    height: 200,
    viewBox: '0 0 300 200',
    content: `<polygon points="10,20 20,10 15,30" fill="#FFA500" />
<polygon points="25,10 35,0 30,20" fill="#000000" />
<polygon points="290,20 280,10 285,30" fill="#FFA500" />
<polygon points="275,10 265,0 270,20" fill="#000000" />
<rect x="40" y="60" rx="10" ry="10" width="220" height="40" fill="#FFA500" />
<text x="150" y="88" font-size="20" font-weight="bold" font-family="Arial, sans-serif" fill="#FFFFFF" text-anchor="middle">EXCLUSIVE</text>
<rect x="90" y="110" width="120" height="40" fill="none" stroke="#FFA500" stroke-width="4" rx="5" ry="5"/>
<text x="150" y="138" font-size="22" font-weight="bold" font-family="Arial, sans-serif" fill="#000000" text-anchor="middle">OFFER</text>
<circle cx="50" cy="175" r="5" stroke="#FFA500" stroke-width="2" fill="none"/>
<rect x="70" y="170" width="8" height="8" stroke="#FFA500" stroke-width="2" fill="none" transform="rotate(45 74 174)" />
<polygon points="100,180 95,170 105,170" stroke="#FFA500" stroke-width="2" fill="none"/>`
  },
  {
    name: 'Sale Banner',
    width: 200,
    height: 80,
    viewBox: '0 0 200 80',
    content: `<rect x="0" y="0" width="200" height="80" fill="#e11d48" rx="8"/>
<text x="100" y="35" font-size="24" font-weight="bold" font-family="Arial" fill="#ffffff" text-anchor="middle">SALE</text>
<text x="100" y="60" font-size="16" font-family="Arial" fill="#fecdd3" text-anchor="middle">Up to 50% OFF</text>`
  },
  {
    name: 'Price Tag',
    width: 120,
    height: 150,
    viewBox: '0 0 120 150',
    content: `<path d="M10 20 L60 0 L110 20 L110 130 Q110 150 90 150 L30 150 Q10 150 10 130 Z" fill="#fbbf24"/>
<circle cx="60" cy="30" r="10" fill="#ffffff"/>
<text x="60" y="80" font-size="14" font-weight="bold" font-family="Arial" fill="#000" text-anchor="middle">SPECIAL</text>
<text x="60" y="110" font-size="28" font-weight="bold" font-family="Arial" fill="#dc2626" text-anchor="middle">$9.99</text>`
  },
  {
    name: 'New Badge',
    width: 100,
    height: 100,
    viewBox: '0 0 100 100',
    content: `<circle cx="50" cy="50" r="45" fill="#22c55e"/>
<circle cx="50" cy="50" r="38" fill="none" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 2"/>
<text x="50" y="45" font-size="14" font-weight="bold" font-family="Arial" fill="#ffffff" text-anchor="middle">NEW</text>
<text x="50" y="65" font-size="11" font-family="Arial" fill="#ffffff" text-anchor="middle">ARRIVAL</text>`
  },
];

export const CustomSvgDialog = () => {
  const { addElement } = useEditorStore();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'path' | 'full'>('full');
  
  // Path mode state
  const [svgPath, setSvgPath] = useState('');
  const [pathViewBox, setPathViewBox] = useState('0 0 100 100');
  const [fillColor, setFillColor] = useState('#3b82f6');
  const [strokeColor, setStrokeColor] = useState('');
  const [strokeWidth, setStrokeWidth] = useState(0);
  
  // Full SVG mode state
  const [svgContent, setSvgContent] = useState('');
  const [svgViewBox, setSvgViewBox] = useState('0 0 300 200');
  const [svgWidth, setSvgWidth] = useState(300);
  const [svgHeight, setSvgHeight] = useState(200);

  const handleAddPathShape = () => {
    if (!svgPath.trim()) {
      toast.error('Please enter an SVG path');
      return;
    }

    addElement({
      type: 'shape',
      x: 50,
      y: 50,
      width: 100,
      height: 100,
      rotation: 0,
      locked: false,
      visible: true,
      opacity: 1,
      shapeType: 'custom',
      fill: fillColor,
      stroke: strokeColor || undefined,
      strokeWidth: strokeWidth || 0,
      svgPath: svgPath.trim(),
      svgViewBox: pathViewBox.trim(),
      isTransparent: false,
    } as any);

    toast.success('Custom shape added');
    setOpen(false);
    setSvgPath('');
  };

  const handleAddFullSvg = () => {
    if (!svgContent.trim()) {
      toast.error('Please enter SVG content');
      return;
    }

    addElement({
      type: 'shape',
      x: 50,
      y: 50,
      width: svgWidth,
      height: svgHeight,
      rotation: 0,
      locked: false,
      visible: true,
      opacity: 1,
      shapeType: 'customFull',
      svgContent: svgContent.trim(),
      svgViewBox: svgViewBox.trim(),
      isTransparent: false,
    } as any);

    toast.success('Custom SVG added');
    setOpen(false);
    setSvgContent('');
  };

  const loadPathExample = (example: typeof svgExamples[0]) => {
    setSvgPath(example.path);
    setPathViewBox(example.viewBox);
  };

  const loadFullExample = (example: typeof fullSvgExamples[0]) => {
    setSvgContent(example.content);
    setSvgViewBox(example.viewBox);
    setSvgWidth(example.width);
    setSvgHeight(example.height);
  };

  const parseSvgFromClipboard = (text: string) => {
    // Extract viewBox
    const viewBoxMatch = text.match(/viewBox=["']([^"']+)["']/);
    if (viewBoxMatch) {
      setSvgViewBox(viewBoxMatch[1]);
    }
    
    // Extract width/height
    const widthMatch = text.match(/width=["'](\d+)["']/);
    const heightMatch = text.match(/height=["'](\d+)["']/);
    if (widthMatch) setSvgWidth(parseInt(widthMatch[1]));
    if (heightMatch) setSvgHeight(parseInt(heightMatch[1]));
    
    // Extract content between <svg> tags
    const contentMatch = text.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    if (contentMatch) {
      // Clean up the content - remove comments and extra whitespace
      let content = contentMatch[1]
        .replace(/<!--[\s\S]*?-->/g, '')
        .trim();
      setSvgContent(content);
    } else {
      // If no svg tags, assume it's just the inner content
      setSvgContent(text.trim());
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="h-auto py-3 flex flex-col gap-1.5 hover:bg-accent w-full">
          <Code className="h-5 w-5" />
          <span className="text-xs">Custom SVG</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Custom SVG Shape</DialogTitle>
        </DialogHeader>
        
        <Tabs value={mode} onValueChange={(v) => setMode(v as 'path' | 'full')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="full">Full SVG Code</TabsTrigger>
            <TabsTrigger value="path">Simple Path</TabsTrigger>
          </TabsList>
          
          <TabsContent value="full" className="space-y-4">
            {/* Full SVG Examples */}
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Quick Examples</Label>
              <div className="flex flex-wrap gap-2">
                {fullSvgExamples.map((example) => (
                  <Button
                    key={example.name}
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => loadFullExample(example)}
                  >
                    {example.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Dimensions */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Width</Label>
                <Input
                  type="number"
                  value={svgWidth}
                  onChange={(e) => setSvgWidth(Number(e.target.value))}
                  min={20}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Height</Label>
                <Input
                  type="number"
                  value={svgHeight}
                  onChange={(e) => setSvgHeight(Number(e.target.value))}
                  min={20}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">ViewBox</Label>
                <Input
                  value={svgViewBox}
                  onChange={(e) => setSvgViewBox(e.target.value)}
                  placeholder="0 0 300 200"
                  className="font-mono text-sm"
                />
              </div>
            </div>

            {/* SVG Content */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <Label className="text-xs">SVG Content (paste full SVG or inner elements)</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs h-6"
                  onClick={async () => {
                    const text = await navigator.clipboard.readText();
                    parseSvgFromClipboard(text);
                    toast.success('Parsed SVG from clipboard');
                  }}
                >
                  Paste & Parse
                </Button>
              </div>
              <Textarea
                value={svgContent}
                onChange={(e) => setSvgContent(e.target.value)}
                placeholder={`<rect x="0" y="0" width="100" height="50" fill="#3b82f6"/>
<text x="50" y="30" text-anchor="middle" fill="#fff">Hello</text>`}
                className="font-mono text-xs min-h-[150px]"
              />
            </div>

            {/* Preview */}
            {svgContent && (
              <div className="space-y-1">
                <Label className="text-xs">Preview</Label>
                <div className="border rounded-md p-4 bg-muted/30 flex items-center justify-center overflow-hidden">
                  <svg
                    width={Math.min(svgWidth, 400)}
                    height={Math.min(svgHeight, 300)}
                    viewBox={svgViewBox}
                    className="max-w-full max-h-[200px]"
                    dangerouslySetInnerHTML={{ __html: svgContent }}
                  />
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleAddFullSvg}>Add SVG</Button>
            </DialogFooter>
          </TabsContent>
          
          <TabsContent value="path" className="space-y-4">
            {/* Path Examples */}
            <div>
              <Label className="text-xs text-muted-foreground mb-2 block">Quick Examples</Label>
              <div className="flex flex-wrap gap-2">
                {svgExamples.map((example) => (
                  <Button
                    key={example.name}
                    variant="outline"
                    size="sm"
                    className="text-xs h-7"
                    onClick={() => loadPathExample(example)}
                  >
                    {example.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* ViewBox */}
            <div className="space-y-1">
              <Label className="text-xs">ViewBox</Label>
              <Input
                value={pathViewBox}
                onChange={(e) => setPathViewBox(e.target.value)}
                placeholder="0 0 100 100"
                className="font-mono text-sm"
              />
            </div>

            {/* SVG Path */}
            <div className="space-y-1">
              <Label className="text-xs">SVG Path Data (d attribute)</Label>
              <Textarea
                value={svgPath}
                onChange={(e) => setSvgPath(e.target.value)}
                placeholder="M10 10 L90 10 L90 90 L10 90 Z"
                className="font-mono text-sm min-h-[100px]"
              />
            </div>

            {/* Colors */}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1">
                <Label className="text-xs">Fill Color</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={fillColor}
                    onChange={(e) => setFillColor(e.target.value)}
                    className="w-10 h-8 rounded border cursor-pointer"
                  />
                  <Input
                    value={fillColor}
                    onChange={(e) => setFillColor(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Stroke Color</Label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={strokeColor || '#000000'}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="w-10 h-8 rounded border cursor-pointer"
                  />
                  <Input
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    placeholder="none"
                    className="font-mono text-xs"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Stroke Width</Label>
                <Input
                  type="number"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  min={0}
                  className="text-xs"
                />
              </div>
            </div>

            {/* Preview */}
            {svgPath && (
              <div className="space-y-1">
                <Label className="text-xs">Preview</Label>
                <div className="border rounded-md p-4 bg-muted/30 flex items-center justify-center">
                  <svg
                    width="120"
                    height="120"
                    viewBox={pathViewBox}
                    className="max-w-full max-h-full"
                  >
                    <path
                      d={svgPath}
                      fill={fillColor}
                      stroke={strokeColor || 'none'}
                      strokeWidth={strokeWidth}
                    />
                  </svg>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleAddPathShape}>Add Shape</Button>
            </DialogFooter>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
