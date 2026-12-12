import { inject } from '@angular/core';
import { CanMatchFn, Router, Routes } from '@angular/router';
import { AuthService } from './services/auth.service';
import { TASKS, Task, canSee } from './tasks';

/** Sends accounts that can't see a task to the first task they can see. */
const canOpen =
  (task: Task): CanMatchFn =>
  async () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    await auth.ready;
    const user = auth.user();
    // Signed out: the page stays blurred behind the sign-in box, and this check runs again after sign-in.
    if (!user || canSee(user, task)) return true;
    const fallback = TASKS.find((t) => canSee(user, t));
    return fallback ? router.createUrlTree(['/', fallback.path]) : false;
  };

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: TASKS[0].path },
  ...TASKS.map((t) => ({
    path: t.path,
    title: t.title,
    loadComponent: t.load,
    data: t.data,
    canMatch: [canOpen(t)],
  })),
  { path: '**', redirectTo: '' },
];
