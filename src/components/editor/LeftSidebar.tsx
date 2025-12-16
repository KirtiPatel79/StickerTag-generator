import { Type, Square, Circle, Image, DollarSign, Calendar, QrCode, Barcode, Tag, Minus, Star, Hexagon, Diamond, ArrowRight } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CustomSvgDialog } from './CustomSvgDialog';

const elementTemplates = [
  { name: 'Text', icon: Type, element: { type: 'text', x: 50, y: 50, width: 150, height: 40, rotation: 0, locked: false, visible: true, opacity: 1, text: 'New Text', fontFamily: 'Arial', fontSize: 16, fontWeight: 'normal', textAlign: 'left', textColor: '#000000', letterSpacing: 0, lineHeight: 1.2 } },
  { name: 'Heading', icon: Type, element: { type: 'text', x: 50, y: 50, width: 200, height: 50, rotation: 0, locked: false, visible: true, opacity: 1, text: 'Heading', fontFamily: 'Arial', fontSize: 28, fontWeight: 'bold', textAlign: 'center', textColor: '#000000', letterSpacing: 0, lineHeight: 1.2 } },
  { name: 'Rectangle', icon: Square, element: { type: 'shape', x: 50, y: 50, width: 100, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'rectangle', fill: '#3b82f6', stroke: '', strokeWidth: 0, cornerRadius: 0, isTransparent: false } },
  { name: 'Circle', icon: Circle, element: { type: 'shape', x: 50, y: 50, width: 80, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'circle', fill: '#3b82f6', stroke: '', strokeWidth: 0, isTransparent: false } },
  { name: 'Arrow', icon: ArrowRight, element: { type: 'shape', x: 50, y: 50, width: 120, height: 60, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'arrow', fill: '#ef4444', stroke: '', strokeWidth: 0, isTransparent: false } },
  { name: 'Star', icon: Star, element: { type: 'shape', x: 50, y: 50, width: 80, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'star', fill: '#f59e0b', stroke: '', strokeWidth: 0, isTransparent: false } },
  { name: 'Hexagon', icon: Hexagon, element: { type: 'shape', x: 50, y: 50, width: 80, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'hexagon', fill: '#8b5cf6', stroke: '', strokeWidth: 0, isTransparent: false } },
  { name: 'Diamond', icon: Diamond, element: { type: 'shape', x: 50, y: 50, width: 80, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'diamond', fill: '#10b981', stroke: '', strokeWidth: 0, isTransparent: false } },
  { name: 'Ribbon', icon: Tag, element: { type: 'shape', x: 50, y: 50, width: 120, height: 40, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'ribbon', fill: '#ef4444', stroke: '', strokeWidth: 0, text: 'OFFER', isTransparent: false } },
  { name: 'OFFER Badge', icon: Tag, element: { type: 'shape', x: 50, y: 50, width: 80, height: 35, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'badge', fill: '#ef4444', text: 'OFFER', fontSize: 14, cornerRadius: 4, isTransparent: false } },
  { name: 'Divider', icon: Minus, element: { type: 'shape', x: 50, y: 50, width: 150, height: 2, rotation: 0, locked: false, visible: true, opacity: 1, shapeType: 'rectangle', fill: '#000000', cornerRadius: 0, isTransparent: false } },
  { name: 'Price Display', icon: DollarSign, element: { type: 'price', x: 50, y: 50, width: 120, height: 60, rotation: 0, locked: false, visible: true, opacity: 1, price: '19.99', oldPrice: '24.99', currency: '$', showStrikethrough: true, fontFamily: 'Arial', fontSize: 28, textColor: '#000000', textAlign: 'center', priceSpacing: 2, letterSpacing: 0 } },
  { name: 'Image', icon: Image, element: { type: 'image', x: 50, y: 50, width: 100, height: 100, rotation: 0, locked: false, visible: true, opacity: 1, src: '' } },
  { name: 'Valid Date', icon: Calendar, element: { type: 'date', x: 50, y: 50, width: 140, height: 30, rotation: 0, locked: false, visible: true, opacity: 1, text: 'Valid Till: {{date}}', fontFamily: 'Arial', fontSize: 11, textColor: '#ffffff', fill: '#000000', cornerRadius: 4 } },
  { name: 'QR Code', icon: QrCode, element: { type: 'qrcode', x: 50, y: 50, width: 80, height: 80, rotation: 0, locked: false, visible: true, opacity: 1, barcodeValue: 'https://example.com' } },
  { name: 'Barcode', icon: Barcode, element: { type: 'barcode', x: 50, y: 50, width: 120, height: 50, rotation: 0, locked: false, visible: true, opacity: 1, barcodeValue: '123456789', barcodeFormat: 'CODE128' } },
];

export const LeftSidebar = () => {
  const { addElement } = useEditorStore();

  const handleAddElement = (template: typeof elementTemplates[0]) => {
    addElement(template.element as any);
  };

  return (
    <div className="w-64 border-r bg-card flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-semibold text-sm text-foreground">Elements</h2>
        <p className="text-xs text-muted-foreground mt-1">Click to add</p>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <div>
            <h3 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Text</h3>
            <div className="grid grid-cols-2 gap-2">
              {elementTemplates.filter((t) => t.element.type === 'text').map((template) => (
                <Button key={template.name} variant="outline" className="h-auto py-3 flex flex-col gap-1.5 hover:bg-accent" onClick={() => handleAddElement(template)}>
                  <template.icon className="h-5 w-5" />
                  <span className="text-xs">{template.name}</span>
                </Button>
              ))}
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Shapes</h3>
            <div className="grid grid-cols-2 gap-2">
              {elementTemplates.filter((t) => t.element.type === 'shape').map((template) => (
                <Button key={template.name} variant="outline" className="h-auto py-3 flex flex-col gap-1.5 hover:bg-accent" onClick={() => handleAddElement(template)}>
                  <template.icon className="h-5 w-5" />
                  <span className="text-xs">{template.name}</span>
                </Button>
              ))}
              <CustomSvgDialog />
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Special</h3>
            <div className="grid grid-cols-2 gap-2">
              {elementTemplates.filter((t) => ['price', 'date', 'image', 'qrcode', 'barcode'].includes(t.element.type)).map((template) => (
                <Button key={template.name} variant="outline" className="h-auto py-3 flex flex-col gap-1.5 hover:bg-accent" onClick={() => handleAddElement(template)}>
                  <template.icon className="h-5 w-5" />
                  <span className="text-xs">{template.name}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};
