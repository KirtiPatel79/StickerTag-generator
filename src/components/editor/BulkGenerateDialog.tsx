import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, FileJson, FileSpreadsheet, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEditorStore } from '@/stores/editorStore';
import { toast } from 'sonner';

interface ProductData {
  [key: string]: string | number;
}

interface BulkGenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (data: ProductData[], mappings: Record<string, string>) => void;
}

export const BulkGenerateDialog = ({ open, onOpenChange, onGenerate }: BulkGenerateDialogProps) => {
  const { elements, bulkData, setBulkData, fieldMappings, setFieldMappings } = useEditorStore();
  const [currentTab, setCurrentTab] = useState('upload');
  const [previewPage, setPreviewPage] = useState(0);

  const placeholders = useMemo(() => {
    const found: string[] = [];
    elements.forEach((el: any) => {
      const text = el.text || '';
      const matches = text.match(/\{\{(\w+)\}\}/g) || [];
      matches.forEach((match: string) => {
        const field = match.replace(/\{\{|\}\}/g, '');
        if (!found.includes(field)) found.push(field);
      });
      if (el.type === 'price') {
        if (el.price?.includes('{{')) {
          const match = el.price.match(/\{\{(\w+)\}\}/);
          if (match && !found.includes(match[1])) found.push(match[1]);
        }
        if (el.oldPrice?.includes('{{')) {
          const match = el.oldPrice.match(/\{\{(\w+)\}\}/);
          if (match && !found.includes(match[1])) found.push(match[1]);
        }
      }
    });
    return found;
  }, [elements]);

  const dataColumns = useMemo(() => {
    if (bulkData.length === 0) return [];
    return Object.keys(bulkData[0]);
  }, [bulkData]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isJson = file.name.endsWith('.json');
    const isCsv = file.name.endsWith('.csv');
    if (!isJson && !isCsv) { toast.error('Please upload a CSV or JSON file'); return; }
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        let data: ProductData[];
        if (isJson) {
          data = JSON.parse(event.target?.result as string);
          if (!Array.isArray(data)) { toast.error('JSON must be an array of objects'); return; }
        } else {
          const result = Papa.parse(event.target?.result as string, { header: true, skipEmptyLines: true });
          data = result.data as ProductData[];
        }
        setBulkData(data);
        toast.success(`Loaded ${data.length} records`);
        const autoMappings: Record<string, string> = {};
        const columns = Object.keys(data[0] || {});
        placeholders.forEach((placeholder) => {
          const match = columns.find((col) => col.toLowerCase() === placeholder.toLowerCase());
          if (match) autoMappings[placeholder] = match;
        });
        setFieldMappings(autoMappings);
      } catch { toast.error('Failed to parse file'); }
    };
    reader.readAsText(file);
  };

  const handleMappingChange = (placeholder: string, column: string) => {
    setFieldMappings({ ...fieldMappings, [placeholder]: column });
  };

  const handleGenerate = () => {
    if (bulkData.length === 0) { toast.error('Please upload data first'); return; }
    const unmapped = placeholders.filter((p) => !fieldMappings[p]);
    if (unmapped.length > 0) { toast.error(`Please map all fields: ${unmapped.join(', ')}`); return; }
    onGenerate(bulkData, fieldMappings);
    onOpenChange(false);
  };

  const itemsPerPage = 6;
  const totalPages = Math.ceil(bulkData.length / itemsPerPage);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh]">
        <DialogHeader><DialogTitle>Bulk Generate Tags</DialogTitle></DialogHeader>
        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">1. Upload Data</TabsTrigger>
            <TabsTrigger value="map" disabled={bulkData.length === 0}>2. Map Fields</TabsTrigger>
            <TabsTrigger value="preview" disabled={bulkData.length === 0}>3. Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <div className="flex justify-center gap-4 mb-4">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                <FileJson className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">Upload your data file</h3>
              <p className="text-sm text-muted-foreground mb-4">Supports CSV and JSON formats</p>
              <div className="relative inline-block">
                <input type="file" accept=".csv,.json" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                <Button><Upload className="h-4 w-4 mr-2" />Select File</Button>
              </div>
            </div>
            {bulkData.length > 0 && (
              <div className="space-y-2">
                <Label>Preview Data ({bulkData.length} records)</Label>
                <ScrollArea className="h-64 border rounded">
                  <Table>
                    <TableHeader><TableRow>{dataColumns.map((col) => <TableHead key={col}>{col}</TableHead>)}</TableRow></TableHeader>
                    <TableBody>{bulkData.slice(0, 10).map((row, i) => <TableRow key={i}>{dataColumns.map((col) => <TableCell key={col}>{String(row[col] || '')}</TableCell>)}</TableRow>)}</TableBody>
                  </Table>
                </ScrollArea>
                {bulkData.length > 10 && <p className="text-sm text-muted-foreground">Showing 10 of {bulkData.length} records</p>}
              </div>
            )}
            <div className="flex justify-end"><Button onClick={() => setCurrentTab('map')} disabled={bulkData.length === 0}>Next: Map Fields</Button></div>
          </TabsContent>
          <TabsContent value="map" className="space-y-4">
            <p className="text-sm text-muted-foreground">Map your data columns to the placeholders in your template.</p>
            {placeholders.length === 0 ? (
              <div className="p-4 bg-muted rounded text-center"><p className="text-sm text-muted-foreground">No placeholders found. Add text with {'{{placeholder}}'} syntax.</p></div>
            ) : (
              <div className="grid gap-4">
                {placeholders.map((placeholder) => (
                  <div key={placeholder} className="flex items-center gap-4">
                    <div className="w-1/3"><code className="bg-muted px-2 py-1 rounded text-sm">{`{{${placeholder}}}`}</code></div>
                    <div className="flex-1">
                      <Select value={fieldMappings[placeholder] || ''} onValueChange={(value) => handleMappingChange(placeholder, value)}>
                        <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                        <SelectContent>{dataColumns.map((col) => <SelectItem key={col} value={col}>{col}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentTab('upload')}>Back</Button>
              <Button onClick={() => setCurrentTab('preview')}>Next: Preview</Button>
            </div>
          </TabsContent>
          <TabsContent value="preview" className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Preview how your tags will look</p>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={() => setPreviewPage(Math.max(0, previewPage - 1))} disabled={previewPage === 0}><ChevronLeft className="h-4 w-4" /></Button>
                <span className="text-sm">Page {previewPage + 1} of {totalPages}</span>
                <Button variant="outline" size="icon" onClick={() => setPreviewPage(Math.min(totalPages - 1, previewPage + 1))} disabled={previewPage >= totalPages - 1}><ChevronRight className="h-4 w-4" /></Button>
              </div>
            </div>
            <ScrollArea className="h-96 border rounded p-4">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {bulkData.slice(previewPage * itemsPerPage, (previewPage + 1) * itemsPerPage).map((data, i) => (
                  <div key={i} className="p-3 border rounded bg-card text-sm">
                    <div className="font-medium mb-2">Tag #{previewPage * itemsPerPage + i + 1}</div>
                    {placeholders.map((placeholder) => (
                      <div key={placeholder} className="flex justify-between text-xs">
                        <span className="text-muted-foreground">{placeholder}:</span>
                        <span>{String(data[fieldMappings[placeholder]] || 'N/A')}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentTab('map')}>Back</Button>
              <Button onClick={handleGenerate}>Generate {bulkData.length} Tags</Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
