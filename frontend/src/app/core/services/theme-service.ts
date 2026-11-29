import { Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'theme';

//single source of truth for the light/dark theme:
//- signal state for components (toggle button label)
//- data-theme attribute on <html> for the CSS tokens
//- persistence in localStorage (try/catch: storage may be unavailable)
//- falls back to prefers-color-scheme when nothing is saved
@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  readonly theme = signal<Theme>('light');

  constructor() {
    this.restore();
  }

  private storedTheme(): Theme | null {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch {
      return null;
    }
  }

  private restore() {
    const saved = this.storedTheme();
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const initial: Theme = saved ?? (prefersDark ? 'dark' : 'light');
    this.theme.set(initial);
    this.apply(initial);
  }

  toggle() {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(next);
    this.apply(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      //storage unavailable - the theme still applies for this session
    }
  }

  private apply(theme: Theme) {
    document.documentElement.setAttribute('data-theme', theme);
  }
}
