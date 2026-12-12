// Lays a filled-in form out on A4 and downloads it. Loaded only when someone presses
// "Download PDF", so jsPDF stays out of the rest of the site.
import { jsPDF } from 'jspdf';
import { Answers, Field, FormDef, RATING_LABELS, allFields } from './form';

// ---- Text the PDF can show -------------------------------------------------------------
// The built-in PDF font only has the Windows-1252 characters: English letters, accents and
// common punctuation. Emoji are dropped; anything else (e.g. Arabic) is reported back.
const SUPPORTED = /^[\n\x20-\x7E\xA0-\xFF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]$/u;
const EMOJI = /^[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u{FE0F}\u{200D}\u{20E3}]$/u;

function clean(s: string) {
  const chars = [...s.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\t/g, '    ')];
  return chars.filter((c) => SUPPORTED.test(c) || !EMOJI.test(c)).join('');
}

/** The first answer with characters the PDF can't show, or null if all are fine. */
export function findUnsupported(form: FormDef, answers: Answers) {
  for (const field of allFields(form)) {
    const chars = [...clean(answers[field.id] ?? '')].filter((c) => !SUPPORTED.test(c));
    if (chars.length) return { field, chars: [...new Set(chars)] };
  }
  return null;
}

// ---- Layout -----------------------------------------------------------------------------
type RGB = [number, number, number];
const INK: RGB = [20, 26, 23];
const MUTED: RGB = [93, 103, 98];
const RULE: RGB = [220, 224, 219];
const ACCENT: RGB = [31, 90, 58]; // --dark-green

const PAGE_W = 210;
const PAGE_H = 297;
const LEFT = 18;
const WIDTH = PAGE_W - 2 * LEFT;
const TOP = 18;
const BOTTOM = PAGE_H - 22; // the footer sits below this
const LABEL_W = 64; // label column of the short answers
const ROW_PAD = 2.6;
const MM_PER_PT = 25.4 / 72;
const LINE_FACTOR = 1.35;

export interface PdfInfo {
  unitName: string;
}

export function downloadPdf(form: FormDef, answers: Answers, info: PdfInfo) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  doc.setProperties({ title: form.title, subject: info.unitName, creator: 'Beirut 02 Portal' });
  doc.setLineHeightFactor(LINE_FACTOR);
  const page = new Page(doc);

  page.header(form.title, info.unitName);
  for (const section of form.sections) {
    page.section(section.title, section.note);
    for (const field of section.fields) {
      const value = clean(answers[field.id] ?? '').trim();
      if (field.type === 'textarea') page.paragraph(field.label, value);
      else page.row(field, value);
    }
  }
  page.footers(`${form.title} · ${clean(info.unitName)}`);

  doc.save(fileName(form, answers, info.unitName));
}

class Page {
  private y = TOP;

  constructor(private doc: jsPDF) {}

  header(title: string, unitName: string) {
    this.font(8, 'bold', ACCENT);
    this.doc.text('BEIRUT 02', LEFT, this.y, { baseline: 'top', charSpace: 0.35 });
    this.y += 5.5;

    this.font(20, 'bold');
    this.y += this.write(clean(title), LEFT, WIDTH) + 1;

    this.font(9.5, 'normal', MUTED);
    this.doc.text(`Unit: ${clean(unitName)}     Downloaded: ${formatDate(new Date())}`, LEFT, this.y, {
      baseline: 'top',
    });
    this.y += 7;

    this.rule(ACCENT, 0.6);
    this.y += 2;
  }

  section(title: string, note?: string) {
    this.y += 6;
    // Keep the heading on the same page as its first answer.
    this.fit(this.lineHeight(12.5) + (note ? this.lineHeight(9) : 0) + 14);
    this.font(12.5, 'bold');
    this.y += this.write(clean(title), LEFT, WIDTH) + 0.5;
    if (note) {
      this.font(9, 'italic', MUTED);
      this.y += this.write(clean(note), LEFT, WIDTH);
    }
    this.y += 1.5;
    this.rule();
  }

  /** A short answer: label on the left, answer on the right. */
  row(field: Field, value: string) {
    this.font(9.5, 'normal', MUTED);
    const label = this.split(clean(field.label), LABEL_W - 4);
    const labelH = this.lineHeight(9.5) * label.length;

    const rating = field.type === 'rating' && value ? Number(value) : 0;
    const text = rating ? `${rating} · ${RATING_LABELS[rating - 1]}` : value ? display(field, value) : '—';
    this.font(10.5);
    const lines = this.split(text, WIDTH - LABEL_W - (rating ? 26 : 0));
    const valueH = this.lineHeight(10.5) * lines.length;

    const h = Math.max(labelH, valueH) + 2 * ROW_PAD;
    this.fit(h);
    const top = this.y + ROW_PAD;

    this.font(9.5, 'normal', MUTED);
    this.doc.text(label, LEFT, top + 0.3, { baseline: 'top' });

    let x = LEFT + LABEL_W;
    if (rating) {
      for (let i = 1; i <= 5; i++) {
        this.doc.setFillColor(...(i <= rating ? ACCENT : RULE));
        this.doc.roundedRect(x + (i - 1) * 4.6, top + 0.2, 3.6, 3.6, 0.7, 0.7, 'F');
      }
      x += 26;
    }
    this.font(10.5, 'normal', value ? INK : MUTED);
    this.doc.text(lines, x, top, { baseline: 'top' });

    this.y += h;
    this.rule();
  }

  /** A long answer: label above, answer below at full width, running across pages if needed. */
  paragraph(label: string, value: string) {
    this.font(10, 'bold');
    const labelLines = this.split(clean(label), WIDTH);
    this.font(10.5);
    const lines = this.split(value || '—', WIDTH);
    const lh = this.lineHeight(10.5);

    // Keep the label with at least the first two lines of the answer.
    this.fit(ROW_PAD + this.lineHeight(10) * labelLines.length + 1.2 + lh * Math.min(lines.length, 2) + ROW_PAD);
    this.y += ROW_PAD;
    this.font(10, 'bold');
    this.y += this.write(labelLines, LEFT, WIDTH) + 1.2;

    this.font(10.5, 'normal', value ? INK : MUTED);
    for (const line of lines) {
      if (this.y + lh > BOTTOM) {
        this.newPage();
        this.font(10.5, 'normal', INK);
      }
      this.doc.text(line, LEFT, this.y, { baseline: 'top' });
      this.y += lh;
    }
    this.y += ROW_PAD;
    this.rule();
  }

  footers(text: string) {
    const total = this.doc.getNumberOfPages();
    for (let i = 1; i <= total; i++) {
      this.doc.setPage(i);
      this.font(8, 'normal', MUTED);
      this.doc.text(text, LEFT, PAGE_H - 12, { baseline: 'top' });
      this.doc.text(`Page ${i} of ${total}`, PAGE_W - LEFT, PAGE_H - 12, { baseline: 'top', align: 'right' });
    }
  }

  // ---- helpers ----

  private font(size: number, style: 'normal' | 'bold' | 'italic' = 'normal', color: RGB = INK) {
    this.doc.setFont('helvetica', style);
    this.doc.setFontSize(size);
    this.doc.setTextColor(...color);
  }

  private split(text: string, width: number): string[] {
    return this.doc.splitTextToSize(text, width);
  }

  /** Writes text (wrapped to `width`) at the current line and returns its height. */
  private write(text: string | string[], x: number, width: number) {
    const lines = typeof text === 'string' ? this.split(text, width) : text;
    this.doc.text(lines, x, this.y, { baseline: 'top' });
    return lines.length * this.lineHeight(this.doc.getFontSize());
  }

  private lineHeight(size: number) {
    return size * MM_PER_PT * LINE_FACTOR;
  }

  private rule(color: RGB = RULE, width = 0.2) {
    this.doc.setDrawColor(...color);
    this.doc.setLineWidth(width);
    this.doc.line(LEFT, this.y, PAGE_W - LEFT, this.y);
  }

  /** Starts a new page unless `h` more millimetres fit on this one. */
  private fit(h: number) {
    if (this.y + h > BOTTOM) this.newPage();
  }

  private newPage() {
    this.doc.addPage();
    this.y = TOP;
  }
}

function display(field: Field, value: string) {
  return field.type === 'date' ? formatDate(new Date(`${value}T00:00`)) : value;
}

function formatDate(d: Date) {
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

/** e.g. "Activity evaluation - Cubs - Winter camp - 2026-12-12.pdf" */
function fileName(form: FormDef, answers: Answers, unitName: string) {
  const parts = [form.title, unitName, ...(form.fileNameFields ?? []).map((id) => answers[id] ?? '')];
  const name = parts
    .map((p) => clean(p).replace(/[\\/:*?"<>|\n]+/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' - ')
    .slice(0, 150);
  return `${name}.pdf`;
}
