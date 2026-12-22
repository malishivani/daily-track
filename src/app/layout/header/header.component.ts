import {
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
} from "@angular/core";

import { Router } from "@angular/router";

import { LayoutService } from "../../core/services/layout.service";
import { ThemeService } from "../../core/services/theme.service";
import { UserService } from "../../core/services/user.service";
import { SIDEBAR_MENU } from "../../core/constants/menu.constants";
import { MenuItem } from "../../core/models/menu";
import { SurpriseGoalService } from "../../core/services/surprise-goal.service";

import { TaskModalService } from '../../core/services/task-modal.service';
import { DailySurprise } from "../../core/models/surprise-goal";
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: "app-header",
  templateUrl: "./header.component.html",
  styleUrls: ["./header.component.css"],
})
export class HeaderComponent implements OnInit, OnDestroy {
  showSurprise = false;

  dailySurprise: DailySurprise | null = null;

  surpriseError = "";
  userName = "";
  greeting = "";
  currentDate = new Date();

  searchText = "";
  searchResults: MenuItem[] = [];

  showSearch = false;
  showNotifications = false;
  showProfile = false;

  private timerId?: ReturnType<typeof setInterval>;

  constructor(
  public layoutService: LayoutService,
  public themeService: ThemeService,
  private userService: UserService,
  private router: Router,
  private elementRef: ElementRef,
  private surpriseGoalService: SurpriseGoalService,
private taskModalService: TaskModalService,
  public notificationService: NotificationService
) {}

  ngOnInit(): void {
    this.userName = this.userService.getUserName();

    this.updateDateTime();

    this.timerId = setInterval(() => {
      this.updateDateTime();
    }, 1000);
  }

  updateDateTime(): void {
    this.currentDate = new Date();

    const hours = this.currentDate.getHours();

    if (hours < 12) {
      this.greeting = "Good Morning";
    } else if (hours < 17) {
      this.greeting = "Good Afternoon";
    } else {
      this.greeting = "Good Evening";
    }
  }

  get userInitials(): string {
    return (
      this.userName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase() || "U"
    );
  }

  searchMenu(): void {
    const value = this.searchText.trim().toLowerCase();

    if (!value) {
      this.searchResults = [];
      this.showSearch = false;
      return;
    }

    this.searchResults = SIDEBAR_MENU.flatMap((group) => group.items).filter(
      (item) => item.title.toLowerCase().includes(value),
    );

    this.showSearch = true;
    this.showNotifications = false;
    this.showProfile = false;
    this.showSurprise = false;
  }

  navigateTo(route: string): void {
    this.router.navigateByUrl(route);

    this.searchText = "";
    this.searchResults = [];

    this.closeDropdowns();
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;

    this.showProfile = false;
    this.showSearch = false;
    this.showSurprise = false;
  }

  toggleProfile(): void {
    this.showProfile = !this.showProfile;

    this.showNotifications = false;
    this.showSearch = false;
    this.showSurprise = false;
  }

addTask(): void {
  this.closeDropdowns();
  this.taskModalService.openAddTask();
}

  closeDropdowns(): void {

  this.showNotifications = false;
  this.showProfile = false;
  this.showSearch = false;
  this.showSurprise = false;

}

  @HostListener("document:click", ["$event"])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.closeDropdowns();
    }
  }

  @HostListener("document:keydown.escape")
  onEscape(): void {
    this.closeDropdowns();
  }

  ngOnDestroy(): void {
    clearInterval(this.timerId);
  }

  toggleSurprise(): void {

  const shouldOpen = !this.showSurprise;

  this.closeDropdowns();

  this.showSurprise = shouldOpen;

  if (this.showSurprise) {
    this.loadSurpriseGoal();
  }

}

loadSurpriseGoal(): void {

  this.surpriseError = '';

  this.dailySurprise = null;

  this.surpriseGoalService.getDailyGoal().subscribe({

    next: (data) => {
      this.dailySurprise = data;
    },

    error: () => {
      this.surpriseError = 'Unable to load surprise goal.';
    }

  });

}

revealGoal(): void {

  if (!this.dailySurprise) return;

  this.dailySurprise.revealed = true;

  this.surpriseGoalService.saveGoal(
    this.dailySurprise
  );

}

completeGoal(): void {

  if (!this.dailySurprise) return;

  this.dailySurprise.completed = true;

  this.surpriseGoalService.saveGoal(
    this.dailySurprise
  );

}
}
