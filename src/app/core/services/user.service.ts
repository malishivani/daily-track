import { Injectable } from '@angular/core';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private readonly storageKey = 'dt-user';

  saveUser(name: string): void {

    const user: User = {
      name: name.trim(),
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(user)
    );
  }

  getUser(): User | null {

    try {
      const data = localStorage.getItem(this.storageKey);

      if (!data) return null;

      const user = JSON.parse(data);

      return typeof user?.name === 'string' &&
        user.name.trim() ? user : null;

    } catch {
      return null;
    }
  }

  getUserName(): string {
    return this.getUser()?.name || '';
  }

  hasUser(): boolean {
    return !!this.getUser();
  }

  removeUser(): void {
    localStorage.removeItem(this.storageKey);
  }

}
