import { Component, HostListener } from '@angular/core';
import { LayoutService } from '../../core/services/layout.service';

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.css']
})
export class MainLayoutComponent {

  constructor(public layoutService: LayoutService) {}

  @HostListener('window:resize')
  onResize(): void {

    if (window.innerWidth > 992) {
      this.layoutService.closeMobileMenu();
    }

  }

  @HostListener('document:keydown.escape')
  closeMenu(): void {
    this.layoutService.closeMobileMenu();
  }

}
