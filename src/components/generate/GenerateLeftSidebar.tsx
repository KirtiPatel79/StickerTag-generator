import { useState } from 'react';
import { Plus, Upload, Trash2, FileSpreadsheet, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useGenerateStore, TagData } from '@/stores/generateStore';
import { toast } from 'sonner';
import Papa from 'papaparse';

export const GenerateLeftSidebar = () => {
  const { tags, addTag, deleteTag, clearTags, importFromCSV, currentConfig } = useGenerateStore();
  const [manualData, setManualData] = useState<Record<string, string>>({});
  const [logoFile, setLogoFile] = useState<string | null>(null);

  // Get fields from current config's field mappings
  const configFields = currentConfig?.fieldMappings 
    ? Object.keys(currentConfig.fieldMappings) 
    : [];

  // Check if config has logo placeholder
  const hasLogoPlaceholder = currentConfig?.template?.elements?.some(
    el => el.isPlaceholder && (el.type === 'image' || el.placeholderKey?.toLowerCase().includes('logo'))
  );

  const handleManualAdd = () => {
    if (configFields.length === 0) {
      toast.error('Please load a config first');
      return;
    }
    
    const hasAnyValue = configFields.some(field => manualData[field]?.trim());
    if (!hasAnyValue) {
      toast.error('Please fill at least one field');
      return;
    }
    
    const tagData: Record<string, string> = { ...manualData };
    if (logoFile) {
      tagData.logo = logoFile;
    }
    
    addTag(tagData as Omit<TagData, 'id'>);
    setManualData({});
    toast.success('Tag added');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setLogoFile(event.target?.result as string);
      toast.success('Logo uploaded');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.name.split('.').pop()?.toLowerCase();

    if (fileType === 'csv') {
      Papa.parse(file, {
        header: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            importFromCSV(results.data as Record<string, string | number>[]);
            toast.success(`Imported ${results.data.length} tags from CSV`);
          }
        },
        error: () => {
          toast.error('Failed to parse CSV file');
        },
      });
    } else if (fileType === 'json') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (Array.isArray(data)) {
            importFromCSV(data);
            toast.success(`Imported ${data.length} tags from JSON`);
          } else {
            toast.error('JSON must be an array of objects');
          }
        } catch {
          toast.error('Failed to parse JSON file');
        }
      };
      reader.readAsText(file);
    } else {
      toast.error('Please upload a CSV or JSON file');
    }

    e.target.value = '';
  };

  return (
    <div className="w-64 border-r bg-card flex flex-col shrink-0">
      <div className="p-3 border-b">
        <h2 className="font-semibold text-sm">Tag Data</h2>
      </div>

      <Tabs defaultValue="manual" className="flex-1 flex flex-col">
        <TabsList className="mx-3 mt-2 grid grid-cols-2">
          <TabsTrigger value="manual" className="text-xs">Manual</TabsTrigger>
          <TabsTrigger value="import" className="text-xs">Import</TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="flex-1 flex flex-col m-0">
          <ScrollArea className="flex-1 p-3">
            {!currentConfig ? (
              <div className="text-center text-muted-foreground text-xs py-8">
                <p>No config loaded</p>
                <p className="mt-1">Load a config from the right sidebar to see input fields</p>
              </div>
            ) : configFields.length === 0 ? (
              <div className="text-center text-muted-foreground text-xs py-8">
                <p>No placeholders in config</p>
                <p className="mt-1">Add placeholder elements in the editor</p>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Logo upload if config has logo placeholder */}
                {hasLogoPlaceholder && (
                  <div className="space-y-1">
                    <Label className="text-xs">Logo</Label>
                    <label className="block">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <Button variant="outline" size="sm" className="w-full h-8 text-xs" asChild>
                        <span>
                          <Image className="h-3 w-3 mr-1" />
                          {logoFile ? 'Change Logo' : 'Import Logo'}
                        </span>
                      </Button>
                    </label>
                    {logoFile && (
                      <div className="mt-1 p-2 border rounded bg-muted/50">
                        <img src={logoFile} alt="Logo preview" className="h-8 w-auto mx-auto object-contain" />
                      </div>
                    )}
                  </div>
                )}

                {/* Dynamic fields from config */}
                {configFields.map((field) => (
                  <div key={field} className="space-y-1">
                    <Label className="text-xs capitalize">{field.replace(/_/g, ' ')}</Label>
                    <Input
                      value={manualData[field] || ''}
                      onChange={(e) => setManualData({ ...manualData, [field]: e.target.value })}
                      placeholder={`Enter ${field.replace(/_/g, ' ')}`}
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
                
                <Button onClick={handleManualAdd} className="w-full h-8 text-xs" size="sm">
                  <Plus className="h-3 w-3 mr-1" />
                  Add Tag
                </Button>
              </div>
            )}
          </ScrollArea>
        </TabsContent>

        <TabsContent value="import" className="flex-1 flex flex-col m-0 p-3">
          <div className="space-y-3">
            <div className="border-2 border-dashed rounded-lg p-4 text-center">
              <FileSpreadsheet className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs text-muted-foreground mb-2">Upload CSV or JSON file</p>
              <label>
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Button variant="outline" size="sm" className="h-7 text-xs" asChild>
                  <span>
                    <Upload className="h-3 w-3 mr-1" />
                    Choose File
                  </span>
                </Button>
              </label>
            </div>

            {currentConfig && configFields.length > 0 && (
              <div className="text-xs text-muted-foreground">
                <p className="font-medium mb-1">Expected columns:</p>
                <ul className="list-disc list-inside space-y-0.5">
                  {configFields.map((field) => (
                    <li key={field}>{field}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Separator />

      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Total Tags</span>
          <span className="text-xs font-medium">{tags.length}</span>
        </div>
        {tags.length > 0 && (
          <Button 
            variant="outline" 
            size="sm" 
            className="w-full h-7 text-xs text-destructive hover:text-destructive"
            onClick={() => {
              clearTags();
              toast.success('All tags cleared');
            }}
          >
            <Trash2 className="h-3 w-3 mr-1" />
            Clear All Tags
          </Button>
        )}
      </div>
    </div>
  );
};