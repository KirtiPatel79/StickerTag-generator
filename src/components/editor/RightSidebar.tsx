import { useEditorStore } from '@/stores/editorStore';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Copy, Lock, Unlock, ChevronUp, ChevronDown, ChevronsUp, ChevronsDown, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

const FONT_FAMILIES = ['Arial', 'Helvetica', 'Times New Roman', 'Georgia', 'Verdana', 'Roboto', 'Open Sans', 'Montserrat', 'Lato', 'Oswald', 'Impact'];
const FONT_WEIGHTS = [{ value: 'normal', label: 'Normal' }, { value: 'bold', label: 'Bold' }, { value: '100', label: 'Thin' }, { value: '300', label: 'Light' }, { value: '500', label: 'Medium' }, { value: '600', label: 'Semi Bold' }, { value: '700', label: 'Bold' }, { value: '900', label: 'Black' }];

export const RightSidebar = () => {
  const { elements, selectedElementId, updateElement, deleteElement, duplicateElement, bringToFront, sendToBack, moveLayerUp, moveLayerDown, selectElement } = useEditorStore();
  const selectedElement = elements.find((el) => el.id === selectedElementId);

  if (!selectedElement) {
    return (
      <div className="w-72 border-l bg-card flex flex-col">
        <div className="p-4 border-b"><h2 className="font-semibold text-sm text-foreground">Properties</h2></div>
        <div className="flex-1 flex items-center justify-center p-4"><p className="text-sm text-muted-foreground text-center">Select an element to edit its properties</p></div>
      </div>
    );
  }

  const handleUpdate = (updates: any) => updateElement(selectedElementId!, updates);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => handleUpdate({ src: event.target?.result as string });
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-72 border-l bg-card flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm text-foreground capitalize">{selectedElement.type} Properties</h2>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className={`h-8 w-8 ${selectedElement.locked ? 'text-destructive hover:text-destructive' : ''}`} onClick={() => handleUpdate({ locked: !selectedElement.locked })}>{selectedElement.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}</Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicateElement(selectedElementId!)}><Copy className="h-4 w-4" /></Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => deleteElement(selectedElementId!)}><Trash2 className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <Tabs defaultValue="style" className="w-full">
          <TabsList className="w-full grid grid-cols-3 p-1 m-2" style={{ width: 'calc(100% - 16px)' }}>
            <TabsTrigger value="style">Style</TabsTrigger>
            <TabsTrigger value="position">Position</TabsTrigger>
            <TabsTrigger value="layers">Layers</TabsTrigger>
          </TabsList>
          
          <TabsContent value="style" className="p-4 space-y-4">
            {/* Placeholder settings */}
            <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Is Placeholder</Label>
                <Switch checked={selectedElement.isPlaceholder || false} onCheckedChange={(checked) => handleUpdate({ isPlaceholder: checked })} />
              </div>
              {selectedElement.isPlaceholder && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Placeholder Key</Label>
                  <Input value={selectedElement.placeholderKey || ''} onChange={(e) => handleUpdate({ placeholderKey: e.target.value })} placeholder="e.g., product_name, price" className="h-8 text-sm" />
                  <p className="text-xs text-muted-foreground">Use this key in your CSV/JSON data</p>
                </div>
              )}
            </div>
            <Separator />

            {(selectedElement.type === 'text' || selectedElement.type === 'price' || selectedElement.type === 'date' || selectedElement.shapeType === 'badge') && (
              <>
                {selectedElement.type !== 'price' && selectedElement.shapeType !== 'badge' && (
                  <div className="space-y-2"><Label>Text Content</Label><Input value={selectedElement.text || ''} onChange={(e) => handleUpdate({ text: e.target.value })} placeholder="Enter text..." /></div>
                )}
                {selectedElement.shapeType === 'badge' && (
                  <div className="space-y-2"><Label>Badge Text</Label><Input value={selectedElement.text || ''} onChange={(e) => handleUpdate({ text: e.target.value })} placeholder="OFFER" /></div>
                )}
                {selectedElement.type === 'price' && (
                  <>
                    <div className="space-y-2"><Label>Price</Label><Input value={selectedElement.price || ''} onChange={(e) => handleUpdate({ price: e.target.value })} placeholder="19.99" /></div>
                    <div className="space-y-2"><Label>Currency Symbol</Label><Input value={selectedElement.currency || '$'} onChange={(e) => handleUpdate({ currency: e.target.value })} placeholder="$" /></div>
                    <div className="flex items-center justify-between"><Label>Strikethrough</Label><Switch checked={selectedElement.showStrikethrough} onCheckedChange={(checked) => handleUpdate({ showStrikethrough: checked })} /></div>
                    {selectedElement.showStrikethrough && (
                      <div className="space-y-2">
                        <Label>Strikethrough Style</Label>
                        <Select value={selectedElement.strikethroughStyle || 'line'} onValueChange={(value) => handleUpdate({ strikethroughStyle: value })}>
                          <SelectTrigger><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="line">Line Through</SelectItem>
                            <SelectItem value="cross">Red Cross (X)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </>
                )}
                <Separator />
                <div className="space-y-2"><Label>Font Family</Label><Select value={selectedElement.fontFamily || 'Arial'} onValueChange={(value) => handleUpdate({ fontFamily: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{FONT_FAMILIES.map((font) => <SelectItem key={font} value={font} style={{ fontFamily: font }}>{font}</SelectItem>)}</SelectContent></Select></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-2"><Label>Font Size</Label><Input type="number" value={selectedElement.fontSize || 16} onChange={(e) => handleUpdate({ fontSize: parseInt(e.target.value) || 16 })} min={8} max={200} /></div>
                  <div className="space-y-2"><Label>Weight</Label><Select value={selectedElement.fontWeight || 'normal'} onValueChange={(value) => handleUpdate({ fontWeight: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{FONT_WEIGHTS.map((weight) => <SelectItem key={weight.value} value={weight.value}>{weight.label}</SelectItem>)}</SelectContent></Select></div>
                </div>
                <div className="space-y-2"><Label>Text Color</Label><div className="flex gap-2"><Input type="color" value={selectedElement.textColor || '#000000'} onChange={(e) => handleUpdate({ textColor: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" /><Input value={selectedElement.textColor || '#000000'} onChange={(e) => handleUpdate({ textColor: e.target.value })} placeholder="#000000" /></div></div>
                <div className="space-y-2"><Label>Text Align</Label><div className="flex gap-1"><Button variant={selectedElement.textAlign === 'left' ? 'default' : 'outline'} size="icon" onClick={() => handleUpdate({ textAlign: 'left' })}><AlignLeft className="h-4 w-4" /></Button><Button variant={selectedElement.textAlign === 'center' ? 'default' : 'outline'} size="icon" onClick={() => handleUpdate({ textAlign: 'center' })}><AlignCenter className="h-4 w-4" /></Button><Button variant={selectedElement.textAlign === 'right' ? 'default' : 'outline'} size="icon" onClick={() => handleUpdate({ textAlign: 'right' })}><AlignRight className="h-4 w-4" /></Button></div></div>
                <div className="space-y-2"><Label>Letter Spacing: {selectedElement.letterSpacing || 0}px</Label><Slider value={[selectedElement.letterSpacing || 0]} onValueChange={([value]) => handleUpdate({ letterSpacing: value })} min={-5} max={20} step={0.5} /></div>
                <div className="space-y-2"><Label>Line Height: {selectedElement.lineHeight || 1.2}</Label><Slider value={[selectedElement.lineHeight || 1.2]} onValueChange={([value]) => handleUpdate({ lineHeight: value })} min={0.5} max={3} step={0.1} /></div>
              </>
            )}
            {selectedElement.type === 'shape' && (
              <>
                <div className="flex items-center space-x-2">
                  <Checkbox id="transparent" checked={selectedElement.isTransparent || false} onCheckedChange={(checked) => handleUpdate({ isTransparent: checked })} />
                  <Label htmlFor="transparent" className="text-sm cursor-pointer">Transparent Fill</Label>
                </div>
                
                {!selectedElement.isTransparent && (
                  <div className="space-y-2"><Label>Fill Color</Label><div className="flex gap-2"><Input type="color" value={selectedElement.fill || '#3b82f6'} onChange={(e) => handleUpdate({ fill: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" /><Input value={selectedElement.fill || '#3b82f6'} onChange={(e) => handleUpdate({ fill: e.target.value })} /></div></div>
                )}
                <div className="space-y-2"><Label>Stroke Color</Label><div className="flex gap-2"><Input type="color" value={selectedElement.stroke || '#000000'} onChange={(e) => handleUpdate({ stroke: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" /><Input value={selectedElement.stroke || ''} onChange={(e) => handleUpdate({ stroke: e.target.value })} placeholder="No stroke" /></div></div>
                <div className="space-y-2"><Label>Stroke Width: {selectedElement.strokeWidth || 0}px</Label><Slider value={[selectedElement.strokeWidth || 0]} onValueChange={([value]) => handleUpdate({ strokeWidth: value })} min={0} max={20} step={1} /></div>
                {selectedElement.shapeType === 'rectangle' && <div className="space-y-2"><Label>Corner Radius: {selectedElement.cornerRadius || 0}px</Label><Slider value={[selectedElement.cornerRadius || 0]} onValueChange={([value]) => handleUpdate({ cornerRadius: value })} min={0} max={50} step={1} /></div>}
                {(selectedElement.shapeType === 'badge' || selectedElement.shapeType === 'ribbon') && (
                  <div className="space-y-2"><Label>Badge/Ribbon Text</Label><Input value={selectedElement.text || ''} onChange={(e) => handleUpdate({ text: e.target.value })} placeholder="OFFER" /></div>
                )}
              </>
            )}
            {selectedElement.type === 'image' && <div className="space-y-2"><Label>Image</Label><Input type="file" accept="image/*" onChange={handleImageUpload} />{selectedElement.src && <img src={selectedElement.src} alt="Preview" className="w-full h-32 object-contain border rounded" />}</div>}
            {selectedElement.type === 'date' && <div className="space-y-2"><Label>Background Color</Label><div className="flex gap-2"><Input type="color" value={selectedElement.fill || '#000000'} onChange={(e) => handleUpdate({ fill: e.target.value })} className="w-12 h-10 p-1 cursor-pointer" /><Input value={selectedElement.fill || '#000000'} onChange={(e) => handleUpdate({ fill: e.target.value })} /></div></div>}
            {(selectedElement.type === 'barcode' || selectedElement.type === 'qrcode') && (
              <div className="space-y-2">
                <Label>{selectedElement.type === 'barcode' ? 'Barcode Value' : 'QR Code Value'}</Label>
                <Input value={selectedElement.barcodeValue || ''} onChange={(e) => handleUpdate({ barcodeValue: e.target.value })} placeholder={selectedElement.type === 'barcode' ? '123456789' : 'https://example.com'} />
              </div>
            )}
            <Separator />
            <div className="space-y-2"><Label>Opacity: {Math.round(selectedElement.opacity * 100)}%</Label><Slider value={[selectedElement.opacity]} onValueChange={([value]) => handleUpdate({ opacity: value })} min={0} max={1} step={0.01} /></div>
          </TabsContent>
          
          <TabsContent value="position" className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2"><Label>X</Label><Input type="number" value={Math.round(selectedElement.x)} onChange={(e) => handleUpdate({ x: parseInt(e.target.value) || 0 })} /></div>
              <div className="space-y-2"><Label>Y</Label><Input type="number" value={Math.round(selectedElement.y)} onChange={(e) => handleUpdate({ y: parseInt(e.target.value) || 0 })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2"><Label>Width</Label><Input type="number" value={Math.round(selectedElement.width)} onChange={(e) => handleUpdate({ width: parseInt(e.target.value) || 20 })} min={20} /></div>
              <div className="space-y-2"><Label>Height</Label><Input type="number" value={Math.round(selectedElement.height)} onChange={(e) => handleUpdate({ height: parseInt(e.target.value) || 20 })} min={20} /></div>
            </div>
            <div className="space-y-2"><Label>Rotation: {selectedElement.rotation}°</Label><Slider value={[selectedElement.rotation]} onValueChange={([value]) => handleUpdate({ rotation: value })} min={0} max={360} step={1} /></div>
          </TabsContent>
          
          <TabsContent value="layers" className="p-4 space-y-4">
            <div className="space-y-2">
              <Label>Layer Order</Label>
              <div className="flex gap-1"><Button variant="outline" size="sm" onClick={() => bringToFront(selectedElementId!)} className="flex-1"><ChevronsUp className="h-4 w-4 mr-1" />Front</Button><Button variant="outline" size="sm" onClick={() => sendToBack(selectedElementId!)} className="flex-1"><ChevronsDown className="h-4 w-4 mr-1" />Back</Button></div>
              <div className="flex gap-1"><Button variant="outline" size="sm" onClick={() => moveLayerUp(selectedElementId!)} className="flex-1"><ChevronUp className="h-4 w-4 mr-1" />Up</Button><Button variant="outline" size="sm" onClick={() => moveLayerDown(selectedElementId!)} className="flex-1"><ChevronDown className="h-4 w-4 mr-1" />Down</Button></div>
            </div>
            <Separator />
            <div className="space-y-2">
              <Label>All Layers</Label>
              <div className="space-y-1">
                {[...elements].sort((a, b) => b.zIndex - a.zIndex).map((el) => (
                  <div key={el.id} className={`p-2 rounded text-sm cursor-pointer flex items-center justify-between ${el.id === selectedElementId ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`} onClick={() => selectElement(el.id)}>
                    <span className="truncate capitalize">{el.type}{el.isPlaceholder ? ' (P)' : ''}</span>
                    {el.locked && <Lock className="h-3 w-3" />}
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </ScrollArea>
    </div>
  );
};
