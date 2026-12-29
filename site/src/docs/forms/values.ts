import { formExample, formSection, shownValues } from '../form-kit';
import { code, list, table, text } from '../pattern-kit';
import { CustomerForm } from './demos/start';
import startCode from './demos/start.tsx?raw';
import { ProfileForm } from './demos/values';
import valuesCode from './demos/values.tsx?raw';

import type { FormDoc } from '../../types/form-docs.types';

export const doc: FormDoc = {
  lead: 'The controls take part in a form as native ones do: their values are in its data, a reset brings the first ones back, and a disabled fieldset turns them off.',
  sections: [
    formSection(
      'What each control gives',
      text(
        "`checkForm()` gives each answer with its type, as the control's `value` holds it. `new FormData(form)` gives what a native form sends: text, with an entry for each value of a list."
      ),
      table(
        ['Control', 'Value', 'While empty', 'In FormData'],
        ['`jl-input`, `jl-textarea`, `jl-search`', 'a text', "`''`", 'the text'],
        ['`jl-number-input`', 'a number', '`null`', "its digits, `''` while empty"],
        ['`jl-select`, `jl-combobox`', "the option's `value`", "`''`", 'the value'],
        ['`jl-radio-group`, `jl-chip-group`', "the option's `value`", "`''`", 'the value, no entry while empty'],
        ['`jl-segmented`', "the option's `value`", 'never: it starts on the first', 'the value'],
        [
          '`jl-chip-group multiple`, `jl-multi-combobox`, `jl-tag-input`, `jl-input-list`',
          'a list of texts',
          '`[]`',
          'an entry for each, none while empty',
        ],
        [
          '`jl-checkbox`, `jl-switch`',
          '`checked`: true or false',
          '`false`',
          '`on` or its `value`, no entry while off',
        ],
        ['Several `jl-checkbox` of one name', 'the `value` of those ticked', '`[]`', 'an entry for each ticked'],
        ['`jl-date-picker`, `jl-calendar`', "a text, `'2026-12-28'`", "`''`", 'the same text'],
        ['`jl-rating`, `jl-slider`', 'a number', '`0` (a rating without a star)', 'its digits'],
        ['`jl-file-drop`', '`files`: a list of `File`', '`[]`', 'an entry for each file, none while empty']
      ),
      formExample(
        {
          description: 'Submit it to see what the form gives.',
          draw: () => {
            const { out, show } = shownValues('The values show here.');
            const form = new ProfileForm();
            form.events.register('save', show);
            return [form, out];
          },
          title: 'Every control in one form',
        },
        valuesCode
      ),
      text(
        'A control of your own takes part too, once it extends `JlFormControl`: `checkForm()` reads its `value`, `values`, `checked` or `files`, and its `jl-field` marks it when it has an `invalid` input.'
      )
    ),
    formSection(
      'Reading and setting one answer',
      code(
        'ts',
        `
        // From the refs of the component:
        this._refs.name.value.get(); // 'Ada Lovelace'
        this._refs.name.value.set('Grace Hopper');
        this._refs.terms.checked.get(); // true

        // In its template: as people type, then once they are done.
        <JlInput name="name" onInput={(text) => this.preview(text)} onChange={(text) => this.save(text)} />`
      ),
      text(
        'Setting a value from code tells no event: the events say what people did. The events of the controls do not bubble; a listener on the form hears them with `{ capture: true }`.'
      )
    ),
    formSection(
      'Where a form starts, and a reset',
      text(
        'A reset brings back the `value` (or `checked`) **attribute**, as for a native field. A JSX prop and `value.set()` set the property, not the attribute: a reset empties those. In a form with a reset, give the first values with `setAttribute()`.'
      ),
      formExample(
        {
          description: 'Change an answer, then reset it.',
          draw: () => {
            const form = new CustomerForm();
            form.customer.set({ email: 'invoices@alpine.example', name: 'Alpine' });
            return [form];
          },
          title: 'A form about a customer',
        },
        startCode
      )
    ),
    formSection(
      'Turning answers off',
      list(
        '`disabled` on a control, or a `<fieldset disabled>` around several, turns them off. Their answers are then **left out**, of `checkForm()` and of `FormData`: a schema that may meet a disabled control takes its key as `.optional()`.',
        'A value people may read but not change is `readonly` where the control has it: it stays in the values.',
        'A disabled control shows no placeholder, and is not checked.'
      )
    ),
    formSection(
      'Traps',
      list(
        "**A `jl-select` without a `placeholder`** shows its first option and sends it, while its own `value` is still `''`. `checkForm()` gives what shows. Give it a `placeholder`, or the `value` it starts on.",
        "**An empty choice needs a value of its own**: `''` means that nothing is chosen. Write `{ value: 'none', label: 'No category' }`.",
        '**A control without a `name`** is in no values, and no error reaches it.'
      )
    ),
  ],
  title: 'Values and reset',
};
