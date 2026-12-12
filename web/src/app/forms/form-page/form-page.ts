import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Answers, FormDef, RATING_LABELS, allFields } from '../form';

/** Shows a form, keeps a draft on this device and downloads the answers as a PDF. */
@Component({
  selector: 'app-form-page',
  templateUrl: './form-page.html',
  styleUrl: './form-page.scss',
})
export class FormPage {
  private auth = inject(AuthService);

  /** From the task's `data` in tasks.ts. */
  readonly form = input.required<FormDef>();

  /** Drafts are kept per account and per form, in this browser only. */
  private readonly draftKey = computed(() => {
    const user = this.auth.user();
    return user ? `form-draft:${user.id}:${this.form().id}` : '';
  });
  protected readonly answers = linkedSignal<Answers>(() => readDraft(this.draftKey()));

  /** Required fields left empty at the last download attempt. */
  protected readonly missing = signal<ReadonlySet<string>>(new Set());
  protected readonly missingLabels = computed(() =>
    allFields(this.form())
      .filter((f) => this.missing().has(f.id))
      .map((f) => f.label),
  );
  protected readonly error = signal('');
  protected readonly busy = signal(false);
  protected readonly done = signal(false);
  protected readonly confirmClear = signal(false);

  protected readonly scale = [1, 2, 3, 4, 5];
  protected readonly ratingLabels = RATING_LABELS;

  constructor() {
    effect(() => {
      const key = this.draftKey();
      const answers = this.answers();
      if (!key) return;
      try {
        if (Object.values(answers).some((v) => v)) localStorage.setItem(key, JSON.stringify(answers));
        else localStorage.removeItem(key);
      } catch {
        // Storage full or blocked: the form still works, the draft just isn't kept.
      }
    });
  }

  protected value(id: string) {
    return this.answers()[id] ?? '';
  }

  protected ratingLabel(id: string) {
    return RATING_LABELS[Number(this.value(id)) - 1] ?? 'Not rated';
  }

  protected set(id: string, value: string) {
    this.answers.update((a) => ({ ...a, [id]: value }));
    this.error.set('');
    this.done.set(false);
    if (this.missing().has(id) && value.trim()) {
      this.missing.update((m) => new Set([...m].filter((x) => x !== id)));
    }
  }

  protected clear() {
    this.answers.set({});
    this.missing.set(new Set());
    this.error.set('');
    this.done.set(false);
    this.confirmClear.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected async download() {
    const form = this.form();
    const answers = this.answers();
    const user = this.auth.user();
    if (!user) return;
    this.error.set('');
    this.done.set(false);

    const missing = allFields(form).filter((f) => f.required && !(answers[f.id] ?? '').trim());
    this.missing.set(new Set(missing.map((f) => f.id)));
    if (missing.length) return this.focus(missing[0].id);

    this.busy.set(true);
    try {
      const pdf = await import('../form-pdf');
      const bad = pdf.findUnsupported(form, answers);
      if (bad) {
        // \u2068…\u2069 keep right-to-left letters (e.g. Arabic) from reordering the sentence.
        this.error.set(
          `“${bad.field.label}” has characters the PDF can't show yet (\u2068${bad.chars.slice(0, 6).join(' ')}\u2069). ` +
            'Please write it in English letters.',
        );
        return this.focus(bad.field.id);
      }
      pdf.downloadPdf(form, answers, { unitName: user.unitName });
      this.done.set(true);
    } catch {
      this.error.set('Could not create the PDF. Please try again.');
    } finally {
      this.busy.set(false);
    }
  }

  private focus(id: string) {
    const el = document.getElementById(`f-${id}`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el?.focus({ preventScroll: true });
  }
}

function readDraft(key: string): Answers {
  if (!key) return {};
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    return saved && typeof saved === 'object' ? saved : {};
  } catch {
    return {};
  }
}
