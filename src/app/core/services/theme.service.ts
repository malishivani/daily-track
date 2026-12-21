import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { THEMES } from '../constants/theme.constants';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {

  readonly themes = THEMES;

  private themeSubject = new BehaviorSubject<string>('lavender');
  private modeSubject = new BehaviorSubject<string>('light');

  currentTheme$ = this.themeSubject.asObservable();
  currentMode$ = this.modeSubject.asObservable();

  constructor() {
    this.loadTheme();
  }

  private loadTheme(): void {

    const savedTheme = localStorage.getItem('dt-theme');
    const savedMode = localStorage.getItem('dt-mode');

    this.setTheme(savedTheme || 'lavender');
    this.setMode(savedMode || 'light');

  }

  setTheme(theme: string): void {

    const selectedTheme = this.themes.some(t => t.id === theme)
      ? theme
      : 'lavender';

    document.documentElement.setAttribute(
      'data-theme',
      selectedTheme
    );

    localStorage.setItem('dt-theme', selectedTheme);

    this.themeSubject.next(selectedTheme);
  }

  setMode(mode: string): void {

    const selectedMode = mode === 'dark' ? 'dark' : 'light';

    document.documentElement.setAttribute(
      'data-mode',
      selectedMode
    );

    document.documentElement.setAttribute(
      'data-bs-theme',
      selectedMode
    );

    localStorage.setItem('dt-mode', selectedMode);

    this.modeSubject.next(selectedMode);
  }

  toggleMode(): void {

    const newMode =
      this.modeSubject.value === 'light' ? 'dark' : 'light';

    this.setMode(newMode);
  }

  get currentTheme(): string {
    return this.themeSubject.value;
  }

  get isDarkMode(): boolean {
    return this.modeSubject.value === 'dark';
  }

}
