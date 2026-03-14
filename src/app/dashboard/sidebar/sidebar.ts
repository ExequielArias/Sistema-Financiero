import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SettingsService } from '../../services/ajustes.service';
import { AuthService, User } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.css',
})
export class Sidebar implements OnInit {
  nombre = '';
  moneda = '';
  user: User | null = null;

  constructor(private settingsService: SettingsService, private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.authService.user$.subscribe(user => {
      this.user = user;
      // Load settings when user changes
      if (user) {
        this.settingsService.settings$.subscribe(settings => {
          this.nombre = settings.nombre || user.email || 'Usuario';
          this.moneda = settings.moneda;
        });
      } else {
        this.nombre = 'Usuario';
        this.moneda = 'ARS';
      }
    });
  }

  async logout() {
    try {
      await this.authService.signOut();
      this.router.navigate(['/login']);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }
}
