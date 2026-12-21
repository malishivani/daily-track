import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LayoutService {

  private sidebarSubject = new BehaviorSubject<boolean>(
    localStorage.getItem('dt-sidebar') === 'true'
  );

  private rightPanelSubject = new BehaviorSubject<boolean>(
    localStorage.getItem('dt-right-panel') !== 'false'
  );

  private mobileMenuSubject = new BehaviorSubject<boolean>(false);

  sidebarCollapsed$ = this.sidebarSubject.asObservable();

  rightPanelVisible$ = this.rightPanelSubject.asObservable();

  mobileMenuOpen$ = this.mobileMenuSubject.asObservable();

  toggleSidebar(): void {

    const newValue = !this.sidebarSubject.value;

    this.sidebarSubject.next(newValue);

    localStorage.setItem(
      'dt-sidebar',
      JSON.stringify(newValue)
    );
  }

  toggleRightPanel(): void {

    const newValue = !this.rightPanelSubject.value;

    this.rightPanelSubject.next(newValue);

    localStorage.setItem(
      'dt-right-panel',
      JSON.stringify(newValue)
    );
  }

  toggleMobileMenu(): void {
    this.mobileMenuSubject.next(
      !this.mobileMenuSubject.value
    );
  }

  closeMobileMenu(): void {
    this.mobileMenuSubject.next(false);
  }

}
