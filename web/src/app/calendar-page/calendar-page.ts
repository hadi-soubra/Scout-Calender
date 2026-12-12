import { Component, signal, viewChild } from '@angular/core';
import { CalendarComponent, MonthPins, NewRange } from '../calendar/calendar';
import { DialogTarget, EventDialogComponent } from '../event-dialog/event-dialog';
import { PinListComponent } from '../pin-list/pin-list';

@Component({
  selector: 'app-calendar-page',
  imports: [CalendarComponent, EventDialogComponent, PinListComponent],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
})
export class CalendarPage {
  private calendar = viewChild.required(CalendarComponent);

  protected readonly month = signal<MonthPins>({ title: '', pins: [] });
  protected readonly dialog = signal<DialogTarget | null>(null);
  protected readonly toast = signal('');

  protected onCreate(range: NewRange) {
    this.dialog.set({ range });
  }

  protected onSaved() {
    this.dialog.set(null);
    this.calendar().refetch();
  }

  protected showToast(msg: string) {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(''), 3500);
  }
}
