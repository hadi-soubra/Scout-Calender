import { Injectable, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export const SITE_NAME = 'Beirut 2 Portal';

/** Sets the browser tab title, and keeps the open task's title for the header. */
@Injectable({ providedIn: 'root' })
export class PageTitle extends TitleStrategy {
  private title = inject(Title);

  /** Title of the open task, or '' on the home page. */
  readonly current = signal('');

  override updateTitle(snapshot: RouterStateSnapshot) {
    const page = this.buildTitle(snapshot) ?? '';
    this.current.set(page);
    this.title.setTitle(page ? `${page} · ${SITE_NAME}` : SITE_NAME);
  }
}
