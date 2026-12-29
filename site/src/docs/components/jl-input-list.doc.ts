import type { JlInputList } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

export const doc: ComponentDoc = {
  className: 'JlInputList',
  description: `A field that takes several values, each in a row of its own: a record's titles, the dates of an event,
several descriptions. People type in each row (an input of any type, or a text area with multiline), or pick each
value from options; Add a value adds a row and each row has its remove button. max caps how many rows there are.
values holds the rows filled in, in their order, and change fires with them. origins() tells, for each value, the row
it started from in the values last set from outside, so a form keeps the rest of a record when a row is corrected,
removed or added. It goes in a jl-field, which gives it
its label, hint and error. In a form it is a control like the others: the form gets each value under its name. For short words people pick or type, such as keywords, a jl-tag-input is lighter.`,
  events: [{ description: 'A value was typed, picked, added or removed.', detail: 'string[]', name: 'change' }],
  examples: [
    {
      description: 'Titles in several languages: one row each, more added as needed.',
      html: `
        <jl-field class="narrow" label="Titles" hint="One title per row.">
          <jl-input-list label="Title" values='["Letters to the council","Lettres au conseil"]'></jl-input-list>
        </jl-field>`,
      title: 'Typed values',
    },
    {
      description: 'Each value picked from a list, at most three.',
      html: `
        <jl-field class="narrow" label="Languages">
          <jl-input-list label="Language" max="3" values='["fr"]'
            options='[{"value":"de","label":"German"},{"value":"en","label":"English"},{"value":"fr","label":"French"},{"value":"it","label":"Italian"}]'></jl-input-list>
        </jl-field>`,
      title: 'Picked values',
    },
    {
      description: 'Long values on several lines; dates in date inputs; and locked, as a form shown read only.',
      html: `
        <div class="stack narrow">
          <jl-field label="Descriptions">
            <jl-input-list label="Description" multiline values='["The minutes of the town council, bound by year."]'></jl-input-list>
          </jl-field>
          <jl-field label="Dates">
            <jl-input-list label="Date" type="date" values='["1952-03-14","1957-12-02"]' disabled></jl-input-list>
          </jl-field>
        </div>`,
      title: 'Kinds of rows',
    },
    {
      description: 'Texts of another language.',
      html: `
        <jl-field class="narrow" label="Titres">
          <jl-input-list label="Titre" add-label="Ajouter une valeur" remove-label="Retirer cette valeur"></jl-input-list>
        </jl-field>`,
      title: 'Other words',
    },
    {
      description:
        'Each value is a record of its own here, with a certainty kept beside it. origins() gives the index each value '
        + 'came from, so removing a row and correcting the next keeps each certainty on its own value: a row added since '
        + 'has no index at all.',
      html: `
        <div class="stack narrow">
          <jl-field label="Dates" hint="Each date with its certainty.">
            <jl-input-list class="demo-dates" label="Date" type="date" values='["1890","1895","1900"]'></jl-input-list>
          </jl-field>
          <p class="muted demo-dates-out">
            Keep the certainty of each date: the list says which value a row came from.
          </p>
        </div>`,
      script: `
// The record of each value, by the index it came from: the certainty of 1895 stays with 1895.
const certainties = ['certain', 'probable', 'certain'];
const list = root.querySelector('.demo-dates');
const out = root.querySelector('.demo-dates-out');
list?.addEventListener('change', () => {
  const parts = list.values.get().map((value, at) => \`\${value} (\${certainties[list.origins()[at]] ?? 'new'})\`);
  out.textContent = parts.join(', ') || 'No date yet.';
});`,
      setup: (root) => {
        const certainties = ['certain', 'probable', 'certain'];
        const list = root.querySelector<JlInputList>('.demo-dates');
        const out = root.querySelector('.demo-dates-out');
        list?.events.register('change', () => {
          if (out !== null) {
            const origins = list.origins();
            const parts = list.values
              .get()
              .map((value, at) => `${value} (${certainties[origins[at] as number] ?? 'new'})`);
            out.textContent = parts.join(', ') || 'No date yet.';
          }
        });
      },
      title: 'Which value a row came from',
    },
  ],
  job: 'forms',
  keywords: 'repeater, several values, add row, multiple',
  level: 'molecule',
  methods: [
    {
      description:
        'The origin of each value of `values`, in its order: the index it had in the values last set from outside, and '
        + 'undefined for a row added since. A row keeps it while it is typed in, a removed row takes it away, so a '
        + 'corrected value is not taken for a removal beside an addition.',
      name: 'origins',
      signature: 'origins(): (number | undefined)[]',
    },
  ],
  name: 'Input list',
  playground: { attributes: { label: 'Title', values: '["First","Second"]' } },
  props: [
    {
      attribute: 'values',
      control: { kind: 'json' },
      default: '[]',
      description:
        'The values filled in, in their order; rows left empty are not among them. Blank values set before the list is connected stay in values until it connects.',
      name: 'values',
      type: 'string[]',
    },
    {
      attribute: 'type',
      control: { kind: 'select', options: ['text', 'number', 'date', 'url', 'email'] },
      default: "'text'",
      description: 'The input of each row, as a jl-input takes it.',
      name: 'type',
      type: 'InputType',
    },
    {
      attribute: 'multiline',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Each value on several lines, in a text area that grows with it.',
      name: 'multiline',
      type: 'boolean',
    },
    {
      attribute: 'options',
      control: { kind: 'json' },
      default: '[]',
      description: 'The values to pick from: each row is a select. None lets people type.',
      name: 'options',
      type: 'SelectOption[]',
    },
    {
      attribute: 'max',
      control: { kind: 'number', min: 0 },
      default: '0',
      description: 'How many values it takes at most; 0 takes any number.',
      name: 'max',
      type: 'number',
    },
    {
      attribute: 'placeholder',
      control: { kind: 'text' },
      default: "''",
      description: 'What an empty row shows.',
      name: 'placeholder',
      type: 'string',
    },
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description: "The name of each row for screen readers: the field's label.",
      name: 'label',
      type: 'string',
    },
    {
      attribute: 'name',
      control: { kind: 'text' },
      default: "''",
      description: "The field's name in the form's data, which gets an entry for each value.",
      name: 'name',
      type: 'string',
    },
    {
      attribute: 'required',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'The form asks for one value at least.',
      name: 'required',
      type: 'boolean',
    },
    {
      attribute: 'invalid',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Every row drawn in the danger colour, for an error the page found.',
      name: 'invalid',
      type: 'boolean',
    },
    {
      attribute: 'disabled',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Locked: the values show, nothing can be added or removed.',
      name: 'disabled',
      type: 'boolean',
    },
    {
      attribute: 'add-label',
      control: { kind: 'text' },
      default: "''",
      description: "The add button's text. Empty: jlib's own text, in the language shown.",
      name: 'addLabel',
      type: 'string',
    },
    {
      attribute: 'remove-label',
      control: { kind: 'text' },
      default: "''",
      description:
        "What a screen reader says for each row's remove button. Empty: jlib's own text, in the language shown.",
      name: 'removeLabel',
      type: 'string',
    },
  ],
  styling: [{ description: 'The rows and the add button.', name: 'base' }],
  summary: 'A field with several values, each in its own row, added and removed.',
  tag: 'jl-input-list',
};
