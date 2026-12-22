import { Component } from '@angular/core';
import { UserService } from '../../core/services/user.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {

  userName = '';

  constructor(
    public themeService: ThemeService,
    private userService: UserService
  ) {
    this.userName = this.userService.getUserName();
  }

  saveProfile(): void {

    const name = this.userName.trim();

    if (!name) {
      alert('Please enter your name.');
      return;
    }

    const user = this.userService.getUser();

    localStorage.setItem('dt-user', JSON.stringify({
      name,
      createdAt: user?.createdAt || new Date().toISOString()
    }));

    window.location.reload();
  }

  resetPreferences(): void {

    this.themeService.setTheme('lavender');
    this.themeService.setMode('light');

  }

  private isDayTrackKey(key: string): boolean {

  return /^dt-(user|theme|mode|sidebar|right-panel|tasks|activity-history|goals|habits|challenges|jobs|quick-note|(health|journal|water|surprise)-\d{4}-\d{2}-\d{2})$/.test(key);

}

exportBackup(): void {

  const data: Record<string, string> = {};

  Object.keys(localStorage).forEach(key => {

    if (this.isDayTrackKey(key)) {
      data[key] = localStorage.getItem(key) || '';
    }

  });

  const backup = {
    app: 'DayTrack',
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: 'application/json' }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download =
    `DayTrack-Backup-${new Date().toISOString().slice(0, 10)}.json`;

  link.click();

  setTimeout(() => URL.revokeObjectURL(url), 1000);

}
async importBackup(event: Event): Promise<void> {

  const input = event.target as HTMLInputElement;

  const file = input.files?.[0];

  if (!file) return;

  try {

    if (localStorage.getItem('dt-active-timer')) {
      alert('Stop your active timer before restoring.');
      return;
    }

    const backup = JSON.parse(await file.text());

    if (
      backup?.app !== 'DayTrack' ||
      backup.version !== 1 ||
      !backup.data ||
      typeof backup.data !== 'object' ||
      Array.isArray(backup.data)
    ) {
      throw new Error('Invalid backup file.');
    }

    const entries = Object.entries(backup.data);

    if (!entries.length) {
      throw new Error('Backup is empty.');
    }

    const arrayKeys = [
      'dt-tasks',
      'dt-activity-history',
      'dt-goals',
      'dt-habits',
      'dt-challenges',
      'dt-jobs'
    ];

    for (const [key, value] of entries) {

      if (
        !this.isDayTrackKey(key) ||
        typeof value !== 'string'
      ) {
        throw new Error('Invalid backup data.');
      }

      if (arrayKeys.includes(key)) {

        const records = JSON.parse(value);

        if (
          !Array.isArray(records) ||
          records.some(item =>
            !item || typeof item !== 'object'
          )
        ) {
          throw new Error('Invalid records.');
        }

      }

      if (
        key === 'dt-user' ||
        /^dt-(health|journal|surprise)-/.test(key)
      ) {

        const record = JSON.parse(value);

        if (
          !record ||
          typeof record !== 'object' ||
          Array.isArray(record)
        ) {
          throw new Error('Invalid record.');
        }

      }

    }

    if (!confirm(
      'Restore this backup? Matching saved records will be overwritten.'
    )) return;

    const previous = new Map<string, string | null>();

    try {

      for (const [key, value] of entries) {

        previous.set(key, localStorage.getItem(key));

        localStorage.setItem(key, value as string);

      }

    } catch (error) {

      previous.forEach((value, key) => {

        if (value === null) {
          localStorage.removeItem(key);
        } else {
          localStorage.setItem(key, value);
        }

      });

      throw error;

    }

    alert('Backup restored successfully!');

    window.location.reload();

  } catch {

    alert('Unable to restore. Check the backup file and available storage.');

  } finally {

    input.value = '';

  }

}
}
