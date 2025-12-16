import { Palette, Sun, Moon, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useThemeStore, themes } from '@/stores/themeStore';
import { cn } from '@/lib/utils';

export const ThemeSelector = () => {
  const { currentTheme, isDark, setTheme, toggleDarkMode } = useThemeStore();

  return (
    <div className="flex items-center gap-0.5">
      <Popover>
        <Tooltip>
          <TooltipTrigger asChild>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Palette className="h-3.5 w-3.5" />
              </Button>
            </PopoverTrigger>
          </TooltipTrigger>
          <TooltipContent>Change Theme</TooltipContent>
        </Tooltip>
        <PopoverContent className="w-56 p-2" align="end">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground px-2 py-1">Select Theme</p>
            {themes.map((theme) => (
              <button
                key={theme.name}
                onClick={() => setTheme(theme.name)}
                className={cn(
                  'w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  currentTheme === theme.name && 'bg-accent'
                )}
              >
                <div className="flex -space-x-1">
                  {theme.preview.map((color, i) => (
                    <div
                      key={i}
                      className="w-4 h-4 rounded-full border border-background"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
                <span className="flex-1 text-left">{theme.name}</span>
                {currentTheme === theme.name && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
      
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={toggleDarkMode}>
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{isDark ? 'Light Mode' : 'Dark Mode'}</TooltipContent>
      </Tooltip>
    </div>
  );
};
