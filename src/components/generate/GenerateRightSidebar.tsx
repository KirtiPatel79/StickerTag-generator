import { useState } from 'react';
import { Printer, Download, Upload, Save, Trash2, Settings, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useGenerateStore, TagConfig } from '@/stores/generateStore';
import { useEditorStore } from '@/stores/editorStore';
import { toast } from 'sonner';

export const GenerateRightSidebar = () => {
  const { 
    tags, 
    tagsPerPage, 
    tagConfigs, 
    currentConfig,
    saveConfig, 
    loadConfig, 
    deleteConfig,
    setTagConfigs
  } = useGenerateStore();
  
  const { elements, pageSettings, loadTemplate } = useEditorStore();
  
  const [configName, setConfigName] = useState('');

  // Get placeholder fields from current config
  const configFields = currentConfig?.fieldMappings 
    ? Object.keys(currentConfig.fieldMappings) 
    : [];

  const handleSaveConfig = () => {
    if (!configName.trim()) {
      toast.error('Please enter a config name');
      return;
    }
    
    // Build field mappings from placeholder elements
    const fieldMappings: Record<string, string> = {};
    elements.forEach(el => {
      if (el.isPlaceholder && el.placeholderKey) {
        fieldMappings[el.placeholderKey] = `{{${el.placeholderKey}}}`;
      }
    });
    
    // Calculate grid from page settings
    const availableWidth = pageSettings.width - (pageSettings.margins?.left || 0) - (pageSettings.margins?.right || 0);
    const availableHeight = pageSettings.height - (pageSettings.margins?.top || 0) - (pageSettings.margins?.bottom || 0);
    const gridColumns = pageSettings.tagWidth ? Math.floor(availableWidth / (pageSettings.tagWidth + (pageSettings.tagGap || 0))) : 1;
    const gridRows = pageSettings.tagHeight ? Math.floor(availableHeight / (pageSettings.tagHeight + (pageSettings.tagGap || 0))) : 1;
    
    saveConfig(
      configName,
      { elements, pageSettings },
      fieldMappings,
      { tagsPerPage, gridColumns, gridRows }
    );
    setConfigName('');
    toast.success('Config saved with template design');
  };

  const handleLoadConfig = (config: TagConfig) => {
    loadConfig(config);
    
    // Also load the template into the editor
    if (config.template) {
      loadTemplate({
        id: config.id,
        name: config.name,
        pageSettings: config.template.pageSettings,
        elements: config.template.elements,
        createdAt: config.createdAt,
        updatedAt: config.createdAt,
      });
    }
    
    toast.success(`Loaded: ${config.name}`);
  };

  const handleExportCSVTemplate = () => {
    if (!currentConfig || configFields.length === 0) {
      toast.error('Load a config first to export CSV template');
      return;
    }

    // Create CSV with headers from config fields
    const csvContent = configFields.join(',') + '\n';
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentConfig.name || 'tag'}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV template exported');
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data)) {
          setTagConfigs([...tagConfigs, ...data]);
          toast.success(`Imported ${data.length} configs`);
        } else if (data.id && data.name) {
          // Single config
          setTagConfigs([...tagConfigs, data]);
          toast.success('Config imported');
        }
      } catch {
        toast.error('Failed to parse config file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePrint = () => {
    window.print();
  };

  const totalPages = Math.ceil(tags.length / tagsPerPage);

  return (
    <div className="w-64 border-l bg-card flex flex-col shrink-0">
      <div className="p-3 border-b">
        <h2 className="font-semibold text-sm">Actions</h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-4">
          {/* Print Section */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">Print</Label>
            <Button onClick={handlePrint} className="w-full h-8 text-xs" disabled={tags.length === 0}>
              <Printer className="h-3 w-3 mr-1" />
              Print Tags
            </Button>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Total pages:</span>
              <span>{totalPages || 0}</span>
            </div>
          </div>

          <Separator />

          {/* Export CSV Template */}
          <div className="space-y-2">
            <Label className="text-xs font-medium">Export Template</Label>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full h-7 text-xs"
              onClick={handleExportCSVTemplate}
              disabled={!currentConfig || configFields.length === 0}
            >
              <FileSpreadsheet className="h-3 w-3 mr-1" />
              Export CSV Template
            </Button>
            {currentConfig && configFields.length > 0 && (
              <div className="text-xs text-muted-foreground">
                Columns: {configFields.join(', ')}
              </div>
            )}
          </div>

          <Separator />

          {/* Config Section */}
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center gap-1">
              <Settings className="h-3 w-3" />
              Configurations
            </Label>
            
            <div className="space-y-1">
              <Input
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                placeholder="Config name..."
                className="h-8 text-xs"
              />
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full h-7 text-xs"
                onClick={handleSaveConfig}
                disabled={elements.length === 0}
              >
                <Save className="h-3 w-3 mr-1" />
                Save Current Config
              </Button>
            </div>

            <label className="block">
              <input type="file" accept=".json" onChange={handleImportConfig} className="hidden" />
              <Button variant="outline" size="sm" className="w-full h-7 text-xs" asChild>
                <span>
                  <Upload className="h-3 w-3 mr-1" />
                  Import Config
                </span>
              </Button>
            </label>
          </div>

          {/* Saved Configs List */}
          {tagConfigs.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <Label className="text-xs font-medium">Saved Configs ({tagConfigs.length})</Label>
                <div className="space-y-1">
                  {tagConfigs.map((config) => (
                    <div
                      key={config.id}
                      className={`flex items-center justify-between p-2 rounded text-xs ${
                        currentConfig?.id === config.id 
                          ? 'bg-primary/10 border border-primary/30' 
                          : 'bg-muted/50'
                      }`}
                    >
                      <button
                        onClick={() => handleLoadConfig(config)}
                        className="flex-1 text-left hover:text-primary truncate"
                      >
                        {config.name}
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => {
                          deleteConfig(config.id);
                          toast.success('Config deleted');
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Current Config Info */}
          {currentConfig && (
            <>
              <Separator />
              <div className="space-y-1 text-xs">
                <p className="font-medium">Current: {currentConfig.name}</p>
                <p className="text-muted-foreground">
                  Tags per page: {currentConfig.layoutSettings.tagsPerPage}
                </p>
                {currentConfig.layoutSettings.gridColumns && (
                  <p className="text-muted-foreground">
                    Grid: {currentConfig.layoutSettings.gridColumns} x {currentConfig.layoutSettings.gridRows}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};