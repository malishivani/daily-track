import { NgModule } from '@angular/core';
import { SharedModule } from '../shared/shared.module';

import { MainLayoutComponent } from './main-layout/main-layout.component';
import { HeaderComponent } from './header/header.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { RightPanelComponent } from './right-panel/right-panel.component';
import { MobileNavbarComponent } from './mobile-navbar/mobile-navbar.component';
import { FooterComponent } from './footer/footer.component';

@NgModule({
  declarations: [
    MainLayoutComponent,
    HeaderComponent,
    SidebarComponent,
    RightPanelComponent,
    MobileNavbarComponent,
    FooterComponent
  ],
  imports: [
    SharedModule
  ],
  exports: [
    MainLayoutComponent
  ]
})
export class LayoutModule {}
