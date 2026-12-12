import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { User } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly user = signal<User | null>(null);
  /** False until the initial /api/me check has finished. */
  readonly checked = signal(false);
  /** Resolves once the initial /api/me check has finished. */
  readonly ready = this.restore();

  private async restore() {
    try {
      this.user.set(await firstValueFrom(this.http.get<User>('/api/me')));
    } catch {
      this.user.set(null);
    } finally {
      this.checked.set(true);
    }
  }

  async login(email: string, password: string) {
    this.user.set(await firstValueFrom(this.http.post<User>('/api/login', { email, password })));
    // Run the route checks again: the page behind the sign-in box may be one this account can't open.
    await this.router.navigateByUrl(this.router.url, { onSameUrlNavigation: 'reload' });
  }

  async logout() {
    try {
      await firstValueFrom(this.http.post('/api/logout', {}));
    } finally {
      this.user.set(null);
      await this.router.navigateByUrl('/');
    }
  }

  canEdit(ownerId: number) {
    const u = this.user();
    return !!u && (u.isAdmin || u.id === ownerId);
  }
}
