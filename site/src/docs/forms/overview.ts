import { formExample, formSection, shownValues } from '../form-kit';
import { code, list, note, table, text } from '../pattern-kit';
import formStyles from './demos/form.css?raw';
import { OrderForm } from './demos/order';
import orderCode from './demos/order.tsx?raw';

import type { FormDoc } from '../../types/form-docs.types';

export const doc: FormDoc = {
  lead: 'A real form, with a field for each question and a control in it for the answer. The field holds the label, the hint and the error.',
  sections: [
    formSection(
      'What goes where',
      text(
        "The field speaks to people, the control holds the answer. Most trouble with a form comes from writing one's part on the other."
      ),
      table(
        ['To…', 'Write', 'On'],
        ['Name the question', '`label="Email"`', 'the field: it names the control for screen readers too'],
        ['Help people answer', '`hint="Like ada@example.com."`', 'the field'],
        ['Say what is wrong', '`error="Enter an email address."`', 'the field: it draws the control as invalid'],
        ['Mark it with an asterisk', '`required`', 'the field: it only draws the mark'],
        [
          'Have it checked',
          '`required`, `min`, `max`, `type="email"`, or a schema',
          'the control, or `checkForm()`',
        ],
        ['Find the answer in the values', '`name="email"`', 'the control: one without a name is left out'],
        ['Start with an answer', '`value="…"`, `checked`', 'the control'],
        ['Turn it off', '`disabled`', 'the control, or a `<fieldset>` around several'],
        ['Say what to do in it', '`placeholder="Choose a category"`', 'the control; an example goes in the hint']
      ),
      code(
        'ts',
        `
        <form>
          <JlField label="Email" hint="We send the receipts there." required>
            <JlInput name="email" type="email" required />
          </JlField>
          <JlButton type="submit" variant="primary" label="Subscribe" />
        </form>`
      ),
      note(
        '`required` is written twice, and means two things: on the field it draws the asterisk, on the control it asks for an answer.'
      )
    ),
    formSection(
      'A whole form',
      text(
        '`checkForm()` does the rest: it checks the answers when the form is submitted, writes each error under its field, and gives the values once they are right. Submit this one empty, then put it right.'
      ),
      formExample(
        {
          description: 'A Jadis component, checked with a schema whose keys are the names of the controls.',
          draw: () => {
            const { out, show } = shownValues('The order shows here.');
            const form = new OrderForm();
            form.events.register('save', show);
            return [form, out];
          },
          title: 'A new order',
        },
        orderCode
      ),
      list(
        '**The schema** is written with Zod here; Valibot, ArkType or any library that follows [Standard Schema](https://standardschema.dev) does as well: see [the same schema in three of them](/forms/errors#zod-valibot-arktype).',
        '**The template** holds the `<form>`, with a `JlField` around each control.',
        '**`onConnect()`** calls `checkForm()` with `this.killSignal`: its listeners go when the component leaves the page, and come back with it.',
        '**`submit`** gets the order, typed by the schema. Here it tells the parent with an event; it may as well call a service of the app, as in [What the server refuses](/forms/errors#what-the-server-refuses).'
      ),
      text('Every example of these pages is a component like this one. They share one style sheet, `form.css`:'),
      code('css', formStyles),
      text(
        'Without Jadis, `checkForm()` is the same call on any form of the page: `checkForm(form, { schema, signal, submit })`. [Showing errors](/forms/errors) says all it does, with a schema or without.'
      )
    ),
    formSection(
      'Which control',
      text('By the answer it takes. Each has its page, under **Fields and choices**.'),
      table(
        ['Answer', 'Control'],
        ['A line of text, an email, a password', '[`jl-input`](/components/input)'],
        ['Several lines', '[`jl-textarea`](/components/textarea)'],
        [
          'A number',
          '[`jl-number-input`](/components/number-input), [`jl-slider`](/components/slider) for a rough one',
        ],
        [
          'One choice',
          '[`jl-radio-group`](/components/radio-group) for a few, [`jl-select`](/components/select) from six, [`jl-combobox`](/components/combobox) from about fifteen or from a server',
        ],
        [
          'Several choices',
          '[`jl-chip-group multiple`](/components/chip-group) for a few, [`jl-multi-combobox`](/components/multi-combobox) from a long list',
        ],
        [
          'Words of their own',
          '[`jl-tag-input`](/components/tag-input), [`jl-input-list`](/components/input-list) for longer ones',
        ],
        [
          'Yes or no',
          '[`jl-checkbox`](/components/checkbox) in a form, [`jl-switch`](/components/switch) for a setting',
        ],
        ['A date', '[`jl-date-picker`](/components/date-picker)'],
        ['A file', '[`jl-file-drop`](/components/file-drop)']
      )
    ),
    formSection(
      'Where to go next',
      list(
        "[Showing errors](/forms/errors): with a schema, with the controls' own checks, from the server.",
        '[Values and reset](/forms/values): what each control gives, where a form starts.',
        '[Saving and leaving](/forms/saving): the submit button, forms in dialogs, changes not saved.',
        "[The forms pattern](/patterns/forms): how SyWare's forms are laid out, worded and saved."
      )
    ),
  ],
  title: 'How forms work',
};
