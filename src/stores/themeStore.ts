import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ThemeColors {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
}

export interface Theme {
  name: string;
  colors: {
    light: ThemeColors;
    dark: ThemeColors;
  };
  preview: string[]; // 4 colors for preview dots
}

export const themes: Theme[] = [
  {
    name: 'Default',
    preview: ['#1e293b', '#64748b', '#94a3b8', '#e2e8f0'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '222.2 84% 4.9%',
        card: '0 0% 100%',
        cardForeground: '222.2 84% 4.9%',
        popover: '0 0% 100%',
        popoverForeground: '222.2 84% 4.9%',
        primary: '222.2 47.4% 11.2%',
        primaryForeground: '210 40% 98%',
        secondary: '210 40% 96.1%',
        secondaryForeground: '222.2 47.4% 11.2%',
        muted: '210 40% 96.1%',
        mutedForeground: '215.4 16.3% 46.9%',
        accent: '210 40% 96.1%',
        accentForeground: '222.2 47.4% 11.2%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '210 40% 98%',
        border: '214.3 31.8% 91.4%',
        input: '214.3 31.8% 91.4%',
        ring: '222.2 84% 4.9%',
      },
      dark: {
        background: '222.2 84% 4.9%',
        foreground: '210 40% 98%',
        card: '222.2 84% 4.9%',
        cardForeground: '210 40% 98%',
        popover: '222.2 84% 4.9%',
        popoverForeground: '210 40% 98%',
        primary: '210 40% 98%',
        primaryForeground: '222.2 47.4% 11.2%',
        secondary: '217.2 32.6% 17.5%',
        secondaryForeground: '210 40% 98%',
        muted: '217.2 32.6% 17.5%',
        mutedForeground: '215 20.2% 65.1%',
        accent: '217.2 32.6% 17.5%',
        accentForeground: '210 40% 98%',
        destructive: '0 62.8% 30.6%',
        destructiveForeground: '210 40% 98%',
        border: '217.2 32.6% 17.5%',
        input: '217.2 32.6% 17.5%',
        ring: '212.7 26.8% 83.9%',
      },
    },
  },
  {
    name: 'Glacier',
    preview: ['#0ea5e9', '#38bdf8', '#7dd3fc', '#e0f2fe'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '201 96% 8%',
        card: '0 0% 100%',
        cardForeground: '201 96% 8%',
        popover: '0 0% 100%',
        popoverForeground: '201 96% 8%',
        primary: '199 89% 48%',
        primaryForeground: '0 0% 100%',
        secondary: '201 96% 96%',
        secondaryForeground: '201 96% 8%',
        muted: '201 96% 96%',
        mutedForeground: '201 30% 45%',
        accent: '201 96% 96%',
        accentForeground: '201 96% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '201 30% 88%',
        input: '201 30% 88%',
        ring: '199 89% 48%',
      },
      dark: {
        background: '201 96% 6%',
        foreground: '201 20% 96%',
        card: '201 80% 8%',
        cardForeground: '201 20% 96%',
        popover: '201 80% 8%',
        popoverForeground: '201 20% 96%',
        primary: '199 89% 48%',
        primaryForeground: '0 0% 100%',
        secondary: '201 50% 15%',
        secondaryForeground: '201 20% 96%',
        muted: '201 50% 15%',
        mutedForeground: '201 20% 60%',
        accent: '201 50% 15%',
        accentForeground: '201 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '201 50% 18%',
        input: '201 50% 18%',
        ring: '199 89% 48%',
      },
    },
  },
  {
    name: 'Harvest',
    preview: ['#f59e0b', '#fbbf24', '#fcd34d', '#fef3c7'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '35 92% 8%',
        card: '0 0% 100%',
        cardForeground: '35 92% 8%',
        popover: '0 0% 100%',
        popoverForeground: '35 92% 8%',
        primary: '38 92% 50%',
        primaryForeground: '35 92% 8%',
        secondary: '48 96% 95%',
        secondaryForeground: '35 92% 8%',
        muted: '48 96% 95%',
        mutedForeground: '35 30% 45%',
        accent: '48 96% 95%',
        accentForeground: '35 92% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '48 40% 88%',
        input: '48 40% 88%',
        ring: '38 92% 50%',
      },
      dark: {
        background: '35 50% 6%',
        foreground: '48 20% 96%',
        card: '35 40% 8%',
        cardForeground: '48 20% 96%',
        popover: '35 40% 8%',
        popoverForeground: '48 20% 96%',
        primary: '38 92% 50%',
        primaryForeground: '35 92% 8%',
        secondary: '35 40% 15%',
        secondaryForeground: '48 20% 96%',
        muted: '35 40% 15%',
        mutedForeground: '48 20% 60%',
        accent: '35 40% 15%',
        accentForeground: '48 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '35 40% 18%',
        input: '35 40% 18%',
        ring: '38 92% 50%',
      },
    },
  },
  {
    name: 'Lavender',
    preview: ['#8b5cf6', '#a78bfa', '#c4b5fd', '#ede9fe'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '263 84% 8%',
        card: '0 0% 100%',
        cardForeground: '263 84% 8%',
        popover: '0 0% 100%',
        popoverForeground: '263 84% 8%',
        primary: '263 70% 58%',
        primaryForeground: '0 0% 100%',
        secondary: '263 70% 96%',
        secondaryForeground: '263 84% 8%',
        muted: '263 70% 96%',
        mutedForeground: '263 30% 45%',
        accent: '263 70% 96%',
        accentForeground: '263 84% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '263 30% 88%',
        input: '263 30% 88%',
        ring: '263 70% 58%',
      },
      dark: {
        background: '263 50% 6%',
        foreground: '263 20% 96%',
        card: '263 40% 8%',
        cardForeground: '263 20% 96%',
        popover: '263 40% 8%',
        popoverForeground: '263 20% 96%',
        primary: '263 70% 58%',
        primaryForeground: '0 0% 100%',
        secondary: '263 40% 15%',
        secondaryForeground: '263 20% 96%',
        muted: '263 40% 15%',
        mutedForeground: '263 20% 60%',
        accent: '263 40% 15%',
        accentForeground: '263 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '263 40% 18%',
        input: '263 40% 18%',
        ring: '263 70% 58%',
      },
    },
  },
  {
    name: 'Brutalist',
    preview: ['#18181b', '#3f3f46', '#71717a', '#d4d4d8'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '0 0% 9%',
        card: '0 0% 100%',
        cardForeground: '0 0% 9%',
        popover: '0 0% 100%',
        popoverForeground: '0 0% 9%',
        primary: '0 0% 9%',
        primaryForeground: '0 0% 100%',
        secondary: '0 0% 96%',
        secondaryForeground: '0 0% 9%',
        muted: '0 0% 96%',
        mutedForeground: '0 0% 45%',
        accent: '0 0% 96%',
        accentForeground: '0 0% 9%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '0 0% 88%',
        input: '0 0% 88%',
        ring: '0 0% 9%',
      },
      dark: {
        background: '0 0% 6%',
        foreground: '0 0% 96%',
        card: '0 0% 9%',
        cardForeground: '0 0% 96%',
        popover: '0 0% 9%',
        popoverForeground: '0 0% 96%',
        primary: '0 0% 96%',
        primaryForeground: '0 0% 9%',
        secondary: '0 0% 15%',
        secondaryForeground: '0 0% 96%',
        muted: '0 0% 15%',
        mutedForeground: '0 0% 60%',
        accent: '0 0% 15%',
        accentForeground: '0 0% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '0 0% 18%',
        input: '0 0% 18%',
        ring: '0 0% 96%',
      },
    },
  },
  {
    name: 'Obsidian',
    preview: ['#6366f1', '#818cf8', '#a5b4fc', '#e0e7ff'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '226 84% 8%',
        card: '0 0% 100%',
        cardForeground: '226 84% 8%',
        popover: '0 0% 100%',
        popoverForeground: '226 84% 8%',
        primary: '239 84% 67%',
        primaryForeground: '0 0% 100%',
        secondary: '226 70% 96%',
        secondaryForeground: '226 84% 8%',
        muted: '226 70% 96%',
        mutedForeground: '226 30% 45%',
        accent: '226 70% 96%',
        accentForeground: '226 84% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '226 30% 88%',
        input: '226 30% 88%',
        ring: '239 84% 67%',
      },
      dark: {
        background: '226 50% 6%',
        foreground: '226 20% 96%',
        card: '226 40% 8%',
        cardForeground: '226 20% 96%',
        popover: '226 40% 8%',
        popoverForeground: '226 20% 96%',
        primary: '239 84% 67%',
        primaryForeground: '0 0% 100%',
        secondary: '226 40% 15%',
        secondaryForeground: '226 20% 96%',
        muted: '226 40% 15%',
        mutedForeground: '226 20% 60%',
        accent: '226 40% 15%',
        accentForeground: '226 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '226 40% 18%',
        input: '226 40% 18%',
        ring: '239 84% 67%',
      },
    },
  },
  {
    name: 'Orchid',
    preview: ['#ec4899', '#f472b6', '#f9a8d4', '#fce7f3'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '336 84% 8%',
        card: '0 0% 100%',
        cardForeground: '336 84% 8%',
        popover: '0 0% 100%',
        popoverForeground: '336 84% 8%',
        primary: '336 80% 58%',
        primaryForeground: '0 0% 100%',
        secondary: '336 70% 96%',
        secondaryForeground: '336 84% 8%',
        muted: '336 70% 96%',
        mutedForeground: '336 30% 45%',
        accent: '336 70% 96%',
        accentForeground: '336 84% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '336 30% 88%',
        input: '336 30% 88%',
        ring: '336 80% 58%',
      },
      dark: {
        background: '336 50% 6%',
        foreground: '336 20% 96%',
        card: '336 40% 8%',
        cardForeground: '336 20% 96%',
        popover: '336 40% 8%',
        popoverForeground: '336 20% 96%',
        primary: '336 80% 58%',
        primaryForeground: '0 0% 100%',
        secondary: '336 40% 15%',
        secondaryForeground: '336 20% 96%',
        muted: '336 40% 15%',
        mutedForeground: '336 20% 60%',
        accent: '336 40% 15%',
        accentForeground: '336 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '336 40% 18%',
        input: '336 40% 18%',
        ring: '336 80% 58%',
      },
    },
  },
  {
    name: 'Solar',
    preview: ['#ca8a04', '#eab308', '#facc15', '#fef08a'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '45 92% 8%',
        card: '0 0% 100%',
        cardForeground: '45 92% 8%',
        popover: '0 0% 100%',
        popoverForeground: '45 92% 8%',
        primary: '45 93% 47%',
        primaryForeground: '45 92% 8%',
        secondary: '55 96% 95%',
        secondaryForeground: '45 92% 8%',
        muted: '55 96% 95%',
        mutedForeground: '45 30% 40%',
        accent: '55 96% 95%',
        accentForeground: '45 92% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '55 40% 85%',
        input: '55 40% 85%',
        ring: '45 93% 47%',
      },
      dark: {
        background: '45 50% 5%',
        foreground: '55 20% 96%',
        card: '45 40% 7%',
        cardForeground: '55 20% 96%',
        popover: '45 40% 7%',
        popoverForeground: '55 20% 96%',
        primary: '45 93% 47%',
        primaryForeground: '45 92% 8%',
        secondary: '45 40% 14%',
        secondaryForeground: '55 20% 96%',
        muted: '45 40% 14%',
        mutedForeground: '55 20% 60%',
        accent: '45 40% 14%',
        accentForeground: '55 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '45 40% 16%',
        input: '45 40% 16%',
        ring: '45 93% 47%',
      },
    },
  },
  {
    name: 'Tide',
    preview: ['#0d9488', '#14b8a6', '#2dd4bf', '#99f6e4'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '168 84% 8%',
        card: '0 0% 100%',
        cardForeground: '168 84% 8%',
        popover: '0 0% 100%',
        popoverForeground: '168 84% 8%',
        primary: '168 76% 42%',
        primaryForeground: '0 0% 100%',
        secondary: '168 70% 96%',
        secondaryForeground: '168 84% 8%',
        muted: '168 70% 96%',
        mutedForeground: '168 30% 40%',
        accent: '168 70% 96%',
        accentForeground: '168 84% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '168 30% 88%',
        input: '168 30% 88%',
        ring: '168 76% 42%',
      },
      dark: {
        background: '168 50% 5%',
        foreground: '168 20% 96%',
        card: '168 40% 7%',
        cardForeground: '168 20% 96%',
        popover: '168 40% 7%',
        popoverForeground: '168 20% 96%',
        primary: '168 76% 42%',
        primaryForeground: '0 0% 100%',
        secondary: '168 40% 14%',
        secondaryForeground: '168 20% 96%',
        muted: '168 40% 14%',
        mutedForeground: '168 20% 60%',
        accent: '168 40% 14%',
        accentForeground: '168 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '168 40% 16%',
        input: '168 40% 16%',
        ring: '168 76% 42%',
      },
    },
  },
  {
    name: 'Verdant',
    preview: ['#16a34a', '#22c55e', '#4ade80', '#bbf7d0'],
    colors: {
      light: {
        background: '0 0% 100%',
        foreground: '142 84% 8%',
        card: '0 0% 100%',
        cardForeground: '142 84% 8%',
        popover: '0 0% 100%',
        popoverForeground: '142 84% 8%',
        primary: '142 71% 45%',
        primaryForeground: '0 0% 100%',
        secondary: '142 70% 96%',
        secondaryForeground: '142 84% 8%',
        muted: '142 70% 96%',
        mutedForeground: '142 30% 40%',
        accent: '142 70% 96%',
        accentForeground: '142 84% 8%',
        destructive: '0 84.2% 60.2%',
        destructiveForeground: '0 0% 100%',
        border: '142 30% 88%',
        input: '142 30% 88%',
        ring: '142 71% 45%',
      },
      dark: {
        background: '142 50% 5%',
        foreground: '142 20% 96%',
        card: '142 40% 7%',
        cardForeground: '142 20% 96%',
        popover: '142 40% 7%',
        popoverForeground: '142 20% 96%',
        primary: '142 71% 45%',
        primaryForeground: '0 0% 100%',
        secondary: '142 40% 14%',
        secondaryForeground: '142 20% 96%',
        muted: '142 40% 14%',
        mutedForeground: '142 20% 60%',
        accent: '142 40% 14%',
        accentForeground: '142 20% 96%',
        destructive: '0 62.8% 40%',
        destructiveForeground: '0 0% 100%',
        border: '142 40% 16%',
        input: '142 40% 16%',
        ring: '142 71% 45%',
      },
    },
  },
];

interface ThemeState {
  currentTheme: string;
  isDark: boolean;
  setTheme: (themeName: string) => void;
  toggleDarkMode: () => void;
  applyTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      currentTheme: 'Default',
      isDark: false,

      setTheme: (themeName: string) => {
        set({ currentTheme: themeName });
        get().applyTheme();
      },

      toggleDarkMode: () => {
        set((state) => ({ isDark: !state.isDark }));
        get().applyTheme();
      },

      applyTheme: () => {
        const { currentTheme, isDark } = get();
        const theme = themes.find((t) => t.name === currentTheme) || themes[0];
        const colors = isDark ? theme.colors.dark : theme.colors.light;
        const root = document.documentElement;

        // Apply colors as CSS variables
        root.style.setProperty('--background', colors.background);
        root.style.setProperty('--foreground', colors.foreground);
        root.style.setProperty('--card', colors.card);
        root.style.setProperty('--card-foreground', colors.cardForeground);
        root.style.setProperty('--popover', colors.popover);
        root.style.setProperty('--popover-foreground', colors.popoverForeground);
        root.style.setProperty('--primary', colors.primary);
        root.style.setProperty('--primary-foreground', colors.primaryForeground);
        root.style.setProperty('--secondary', colors.secondary);
        root.style.setProperty('--secondary-foreground', colors.secondaryForeground);
        root.style.setProperty('--muted', colors.muted);
        root.style.setProperty('--muted-foreground', colors.mutedForeground);
        root.style.setProperty('--accent', colors.accent);
        root.style.setProperty('--accent-foreground', colors.accentForeground);
        root.style.setProperty('--destructive', colors.destructive);
        root.style.setProperty('--destructive-foreground', colors.destructiveForeground);
        root.style.setProperty('--border', colors.border);
        root.style.setProperty('--input', colors.input);
        root.style.setProperty('--ring', colors.ring);

        // Toggle dark class
        if (isDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      },
    }),
    {
      name: 'theme-storage',
    }
  )
);

// Initialize theme on load
if (typeof window !== 'undefined') {
  setTimeout(() => {
    useThemeStore.getState().applyTheme();
  }, 0);
}
