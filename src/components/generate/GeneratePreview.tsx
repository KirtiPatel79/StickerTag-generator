import { useGenerateStore } from '@/stores/generateStore';
import { useEditorStore } from '@/stores/editorStore';
import { ScrollArea } from '@/components/ui/scroll-area';

export const GeneratePreview = () => {
  const { tags, tagsPerPage, currentPage, zoom } = useGenerateStore();
  const { pageSettings } = useEditorStore();

  const totalPages = Math.ceil(tags.length / tagsPerPage);
  const startIndex = (currentPage - 1) * tagsPerPage;
  const currentTags = tags.slice(startIndex, startIndex + tagsPerPage);

  // Calculate grid layout based on tags per page
  const getGridCols = () => {
    if (tagsPerPage <= 4) return 2;
    if (tagsPerPage <= 6) return 2;
    if (tagsPerPage <= 9) return 3;
    if (tagsPerPage <= 12) return 3;
    return 4;
  };

  const gridCols = getGridCols();
  const gridRows = Math.ceil(tagsPerPage / gridCols);

  // Convert units to pixels for display
  const convertToPixels = (value: number, unit: string) => {
    switch (unit) {
      case 'in': return value * 96;
      case 'mm': return value * 3.7795;
      case 'cm': return value * 37.795;
      default: return value;
    }
  };

  const pageWidthPx = convertToPixels(pageSettings.width, pageSettings.unit);
  const pageHeightPx = convertToPixels(pageSettings.height, pageSettings.unit);

  const scale = zoom / 100;

  return (
    <div className="flex-1 bg-muted/30 overflow-auto">
      <ScrollArea className="h-full">
        <div className="min-h-full p-8 flex items-start justify-center">
          <div
            className="bg-background shadow-lg rounded border"
            style={{
              width: pageWidthPx * scale,
              minHeight: pageHeightPx * scale,
              transform: `scale(1)`,
              transformOrigin: 'top center',
            }}
          >
            {tags.length === 0 ? (
              <div className="h-full min-h-[400px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <p className="text-sm">No tags to display</p>
                  <p className="text-xs mt-1">Add tags manually or import from CSV</p>
                </div>
              </div>
            ) : (
              <div 
                className="p-4 grid gap-3"
                style={{
                  gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
                }}
              >
                {currentTags.map((tag, index) => (
                  <div
                    key={tag.id}
                    className="border rounded-lg p-3 bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="space-y-1">
                      <div className="text-xs text-muted-foreground">
                        #{startIndex + index + 1}
                      </div>
                      {Object.entries(tag)
                        .filter(([key]) => key !== 'id')
                        .map(([key, value]) => (
                          <div key={key} className="text-xs">
                            <span className="font-medium capitalize text-muted-foreground">
                              {key.replace('_', ' ')}:
                            </span>{' '}
                            <span>{String(value)}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};
