import { Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import { ThemeService } from '../../core/services/theme.service';
import { UserService } from '../../core/services/user.service';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.component.html',
  styleUrls: ['./welcome.component.css']
})
export class WelcomeComponent implements OnInit {

  saveError = '';

  welcomeForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(50),
        Validators.pattern(/\S/)
      ]
    })
  });

  constructor(
    public themeService: ThemeService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {

    if (this.userService.hasUser()) {
      this.router.navigateByUrl('/dashboard', {
        replaceUrl: true
      });
    }

  }

  get nameControl() {
    return this.welcomeForm.controls.name;
  }

  getStarted(): void {

    this.saveError = '';

    if (this.welcomeForm.invalid) {
      this.welcomeForm.markAllAsTouched();
      return;
    }

    const name = this.nameControl.value.trim();

    try {
      this.userService.saveUser(name);

      this.router.navigateByUrl('/dashboard', {
        replaceUrl: true
      });

    } catch {
      this.saveError = 'Unable to save your name. Please enable browser storage.';
    }

  }

}
