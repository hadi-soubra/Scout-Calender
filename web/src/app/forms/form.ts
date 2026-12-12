/**
 * A form is plain data: sections of fields. The form page draws it on screen and the PDF
 * download lays it out on paper, so a new form only needs a new definition file.
 */
export interface FormDef {
  /** Used to keep each form's draft apart; change it and existing drafts are dropped. */
  id: string;
  title: string;
  /** Shown under the title on screen. */
  intro?: string;
  /** The PDF is named "<title> - <unit> - <these answers>.pdf". */
  fileNameFields?: string[];
  sections: FormSection[];
}

export interface FormSection {
  title: string;
  /** Shown under the section title, on screen and in the PDF. */
  note?: string;
  fields: Field[];
}

interface BaseField {
  /** Unique within the form. */
  id: string;
  label: string;
  required?: boolean;
  /** Help text under the label (on screen only). */
  hint?: string;
  placeholder?: string;
}

/**
 * text: one line · textarea: a paragraph · number · date
 * rating: 1 to 5, labelled with RATING_LABELS · choice: pick one of `options`
 */
export type Field = BaseField &
  ({ type: 'text' | 'textarea' | 'number' | 'date' | 'rating' } | { type: 'choice'; options: string[] });

/** Every answer is kept as text; an unanswered field is '' or missing. */
export type Answers = Record<string, string>;

export const RATING_LABELS = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export const allFields = (form: FormDef) => form.sections.flatMap((s) => s.fields);
