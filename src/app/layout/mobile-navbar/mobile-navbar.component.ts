import { Component } from '@angular/core';
import { LayoutService } from '../../core/services/layout.service';
import { TaskModalService } from '../../core/services/task-modal.service';

@Component({
  selector: 'app-mobile-navbar',
  templateUrl: './mobile-navbar.component.html',
  styleUrls: ['./mobile-navbar.component.css']
})
export class MobileNavbarComponent {

  constructor(
    public layoutService: LayoutService,
    private taskModalService: TaskModalService
  ) {}

  addTask(): void {

    this.layoutService.closeMobileMenu();

    this.taskModalService.openAddTask();

  }

  openMenu(): void {
    this.layoutService.toggleMobileMenu();
  }

  closeMenu(): void {
    this.layoutService.closeMobileMenu();
  }

}
