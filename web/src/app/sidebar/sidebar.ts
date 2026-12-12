import { Component, computed, inject, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { TASKS, canSee } from '../tasks';
import { textOn } from '../dates';

/** Short names for the sidebar title, e.g. "B2 Cubs Portal". Units not listed here use their full name. */
const SHORT_NAMES: Record<string, string> = {
  Group: 'Admin',
  'Cub Scouts': 'Cubs',
  'Boy Scouts': 'BS',
  'Girl Scouts': 'GS',
  Pioneers: 'Pios',
};

/** A link to every task this account can see, in the signed-in unit's colour. */
@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  host: {
    '[style.background]': 'auth.user()?.color',
    '[style.color]': 'text()',
    '[class.themed]': '!!auth.user()',
  },
})
export class SidebarComponent {
  protected auth = inject(AuthService);

  protected readonly title = computed(() => {
    const unit = this.auth.user()?.unitName;
    return unit ? `B2 ${SHORT_NAMES[unit] ?? unit} Portal` : 'B2 Portal';
  });

  /** A link was followed: the phone menu closes. */
  readonly navigate = output<void>();

  /** Signed out, the sidebar is blurred behind the sign-in box. */
  protected readonly tasks = computed(() => {
    const user = this.auth.user();
    return TASKS.filter((t) => (user ? canSee(user, t) : !t.visibleTo));
  });

  protected readonly text = computed(() => {
    const user = this.auth.user();
    return user ? textOn(user.color) : null;
  });
}
