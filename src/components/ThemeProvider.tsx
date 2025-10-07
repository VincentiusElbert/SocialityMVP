import React from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: 'light' | 'dark' | 'system' | string;
  storageKey?: string;
};

export default function ThemeProvider({ children, defaultTheme = 'dark', storageKey = 'vite-ui-theme' }: ThemeProviderProps) {
  return (
    <NextThemesProvider attribute="class" defaultTheme={defaultTheme} enableSystem storageKey={storageKey}>
      {children}
    </NextThemesProvider>
  );
}
