import { Type } from '@angular/core';
import { User } from './models';
import { evaluationForm } from './forms/evaluation.form';

/**
 * Every page of the portal. Each task gets a link in the sidebar and its own URL.
 * To add one, add an entry here; the sidebar and the routes are built from this list.
 */
export interface Task {
  /** URL of the task: 'calendar' is served at /calendar. */
  path: string;
  /** Shown in the sidebar and the browser tab. */
  title: string;
  icon: 'calendar' | 'form';
  /** Who can see and open the task. Leave it out to show it to every account. */
  visibleTo?: (user: User) => boolean;
  /** The page component, loaded when the task is first opened. */
  load: () => Promise<Type<unknown>>;
  /** Handed to the page component as inputs. */
  data?: Record<string, unknown>;
}

/** Only the Group (admin) account. */
export const groupOnly = (u: User) => u.isAdmin;

/** Only the listed unit accounts (by email), plus the Group account. */
export const unitsOnly =
  (...emails: string[]) =>
  (u: User) =>
    u.isAdmin || emails.some((e) => e.toLowerCase() === u.email);

/** In sidebar order. The first task is the page that opens first, so keep it one every account can see. */
export const TASKS: Task[] = [
  {
    path: 'calendar',
    title: 'Calendar',
    icon: 'calendar',
    load: () => import('./calendar-page/calendar-page').then((m) => m.CalendarPage),
  },
  {
    path: 'evaluation',
    title: 'Evaluation form',
    icon: 'form',
    load: () => import('./forms/form-page/form-page').then((m) => m.FormPage),
    data: { form: evaluationForm },
  },
];

export const canSee = (user: User, task: Task) => !task.visibleTo || task.visibleTo(user);
