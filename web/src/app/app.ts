import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { LoginOverlayComponent } from './login-overlay/login-overlay';
import { SidebarComponent } from './sidebar/sidebar';
import { PageTitle } from './page-title';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, LoginOverlayComponent, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown.escape)': 'menuOpen.set(false)' },
})
export class App {
  protected auth = inject(AuthService);
  protected page = inject(PageTitle);
  /** The sidebar on narrower screens, where it slides in as a menu. */
  protected readonly menuOpen = signal(false);
}
