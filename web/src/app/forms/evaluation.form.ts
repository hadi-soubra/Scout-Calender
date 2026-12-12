import { FormDef } from './form';

// Placeholder questions until the real evaluation form is ready: edit freely.
// The PDF always includes the unit's name and the date it was downloaded.
export const evaluationForm: FormDef = {
  id: 'evaluation',
  title: 'Activity evaluation',
  intro: 'Fill this in after an activity, then download the PDF and send it to the group leader.',
  fileNameFields: ['activity', 'date'],
  sections: [
    {
      title: 'Activity',
      fields: [
        { id: 'activity', type: 'text', label: 'Activity', required: true, placeholder: 'e.g. Winter camp' },
        { id: 'date', type: 'date', label: 'Date', required: true },
        { id: 'location', type: 'text', label: 'Location' },
        { id: 'participants', type: 'number', label: 'Number of participants' },
        { id: 'leaders', type: 'text', label: 'Leaders present' },
        { id: 'filledBy', type: 'text', label: 'Filled in by', required: true, placeholder: 'Your name' },
      ],
    },
    {
      title: 'Ratings',
      note: '1 = poor, 5 = excellent.',
      fields: [
        { id: 'overall', type: 'rating', label: 'Overall', required: true },
        { id: 'planning', type: 'rating', label: 'Planning and preparation' },
        { id: 'program', type: 'rating', label: 'Program and activities' },
        { id: 'participation', type: 'rating', label: 'Participation of the scouts' },
        { id: 'safety', type: 'rating', label: 'Safety' },
        { id: 'timing', type: 'rating', label: 'Timing' },
      ],
    },
    {
      title: 'Feedback',
      fields: [
        { id: 'wentWell', type: 'textarea', label: 'What went well?' },
        { id: 'improve', type: 'textarea', label: 'What could be improved?' },
        { id: 'issues', type: 'textarea', label: 'Incidents or issues', hint: 'Injuries, behaviour, equipment…' },
        { id: 'again', type: 'choice', label: 'Would you run this activity again?', options: ['Yes', 'With changes', 'No'] },
        { id: 'notes', type: 'textarea', label: 'Anything else' },
      ],
    },
  ],
};
