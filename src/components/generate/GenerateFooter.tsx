import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Minus, Plus, Maximize } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useGenerateStore } from '@/stores/generateStore';

export const GenerateFooter = () => {
  const { tags, tagsPerPage, currentPage, setCurrentPage, zoom, setZoom } = useGenerateStore();

  const totalPages = Math.ceil(tags.length / tagsPerPage);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const zoomIn = () => setZoom(Math.min(zoom + 10, 400));
  const zoomOut = () => setZoom(Math.max(zoom - 10, 25));
  const fitToScreen = () => setZoom(100);

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      
      if (currentPage > 3) pages.push('...');
      
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) pages.push(i);
      
      if (currentPage < totalPages - 2) pages.push('...');
      
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="h-8 border-t bg-card flex items-center px-3 gap-3 shrink-0">
      {/* Page Info */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="font-medium">Tags:</span>
        <span>{tags.length}</span>
      </div>

      <div className="w-px h-4 bg-border" />

      {/* Pagination */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => goToPage(1)}
          disabled={currentPage === 1 || totalPages === 0}
        >
          <ChevronsLeft className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1 || totalPages === 0}
        >
          <ChevronLeft className="h-3 w-3" />
        </Button>

        <div className="flex items-center gap-0.5">
          {getPageNumbers().map((page, idx) => (
            typeof page === 'number' ? (
              <Button
                key={idx}
                variant={currentPage === page ? 'default' : 'ghost'}
                size="icon"
                className="h-6 w-6 text-xs"
                onClick={() => goToPage(page)}
              >
                {page}
              </Button>
            ) : (
              <span key={idx} className="px-1 text-xs text-muted-foreground">
                {page}
              </span>
            )
          ))}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          <ChevronRight className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          onClick={() => goToPage(totalPages)}
          disabled={currentPage === totalPages || totalPages === 0}
        >
          <ChevronsRight className="h-3 w-3" />
        </Button>
      </div>

      <div className="flex-1" />

      {/* Zoom Controls */}
      <div className="flex items-center gap-1.5">
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomOut} disabled={zoom <= 25}>
          <Minus className="h-3 w-3" />
        </Button>
        <Slider
          value={[zoom]}
          onValueChange={([v]) => setZoom(v)}
          min={25}
          max={400}
          step={5}
          className="w-24"
        />
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={zoomIn} disabled={zoom >= 400}>
          <Plus className="h-3 w-3" />
        </Button>
        <span className="text-xs w-10 text-center">{zoom}%</span>
        <div className="w-px h-4 bg-border" />
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={fitToScreen} title="Reset zoom">
          <Maximize className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
};
