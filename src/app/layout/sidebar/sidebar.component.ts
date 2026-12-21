import { Component } from '@angular/core';

import { LayoutService } from '../../core/services/layout.service';
import { UserService } from '../../core/services/user.service';
import { SIDEBAR_MENU } from '../../core/constants/menu.constants';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {

  menuGroups = SIDEBAR_MENU;

  userName: string = '';

  constructor(
    public layoutService: LayoutService,
    private userService: UserService
  ) {
    this.userName = this.userService.getUserName();
  }

  get userInitials(): string {

    return this.userName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase() || 'U';

  }

  toggleSidebar(): void {
    this.layoutService.toggleSidebar();
  }

  closeMobileMenu(): void {
    this.layoutService.closeMobileMenu();
  }

}
