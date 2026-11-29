import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { ThemeService } from '../../../core/services/theme-service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  constructor(
    private _authService: AuthService,
    private _themeService: ThemeService,
  ) {}

  //theme state lives in ThemeService (persisted, applied on <html>)
  get theme() {
    return this._themeService.theme;
  }

  toggleTheme() {
    this._themeService.toggle();
  }

  logout() {
    this._authService.logout();
  }
}
