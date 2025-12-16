import { Tag, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { UserDropdown } from '@/components/UserDropdown';

export const GenerateToolbar = () => {
  const navigate = useNavigate();

  return (
    <div className="h-14 border-b bg-card flex items-center px-4 gap-3 shrink-0">
      {/* Brand Area */}
      <div className="flex items-center gap-2">
        <div className="p-2 bg-primary rounded-lg">
          <Tag className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-sm font-bold leading-tight">Tag Generator Pro</h1>
          <span className="text-[10px] text-muted-foreground leading-tight">Create & Generate Tags</span>
        </div>
      </div>

      <div className="flex-1" />
      
      <Button variant="default" size="sm" className="h-8 text-xs" onClick={() => navigate('/editor')}>
        <Pencil className="h-3.5 w-3.5 mr-1.5" />
        Edit Tags
      </Button>
      
      <UserDropdown />
    </div>
  );
};
