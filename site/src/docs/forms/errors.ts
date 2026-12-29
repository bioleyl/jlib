import { formExample, formSection, shownValues } from '../form-kit';
import { code, list, note, rules, table, text } from '../pattern-kit';
import { BookingForm } from './demos/booking';
import bookingCode from './demos/booking.tsx?raw';
import { TeamForm } from './demos/by-hand';
import teamCode from './demos/by-hand.tsx?raw';
import { SubscribeForm } from './demos/own-checks';
import subscribeCode from './demos/own-checks.tsx?raw';
import { ProjectForm } from './demos/refusal';
import projectCode from './demos/refusal.tsx?raw';
import arktypeSchema from './demos/schemas/arktype.ts?raw';
import valibotSchema from './demos/schemas/valibot.ts?raw';
import zodSchema from './demos/schemas/zod.ts?raw';
import { ReceiptEmail } from './demos/set-error';
import errorCode from './demos/set-error.tsx?raw';

import type { FormDoc } from '../../types/form-docs.types';

const WIDTH = 'width: 100%; max-width: 320px';

export const doc: FormDoc = {
  lead: 'An error shows under its field, says how to put it right, and goes once the answer is right. Set it yourself, or have the whole form checked.',
  sections: [
    formSection(
      'An error under a field',
      text(
        "Put the control in a `jl-field` and set the field's `error`. It takes the place of the hint, draws the control as invalid, and is read out by screen readers. An empty text takes it away, and the hint comes back."
      ),
      formExample(
        {
          draw: () => [new ReceiptEmail()],
          title: 'In the template and from code',
        },
        errorCode
      ),
      rules(
        {
          preview: `<jl-field label="Email" error="Enter an email address, like ada@example.com." style="${WIDTH}"><jl-input value="ada"></jl-input></jl-field>`,
          text: "The field's `error`: a text, and the control is drawn as invalid with it.",
        },
        {
          preview: `<jl-field label="Email" style="${WIDTH}"><jl-input value="ada" invalid></jl-input></jl-field>`,
          text: "The control's `invalid` alone: it is red, and says nothing. It is there for a control without a field.",
        }
      ),
      note(
        'It works with every control of a form but `jl-search`. A checkbox or a switch shows its own label: put it in a `jl-field` without a label, for its error.'
      ),
      text(
        "A value you accept but want to remark on, such as a name already used, takes the field's `warning` instead: the control stays valid, the form can be sent, and the hint stays. An error shows in its place."
      )
    ),
    formSection(
      'With a schema',
      text(
        '`checkForm()` checks the whole form with a schema, from **any library that follows [Standard Schema](https://standardschema.dev)**: [Zod](https://zod.dev), [Valibot](https://valibot.dev), [ArkType](https://arktype.io) and others. The app installs the one it likes; jlib imports none. The keys of the schema are the names of the controls, and its messages are what the fields say.'
      ),
      formExample(
        {
          description: 'Submit it empty, then answer: each error goes as its field is put right.',
          draw: () => {
            const { out, show } = shownValues('The booking shows here.');
            const form = new BookingForm();
            form.events.register('save', show);
            return [form, out];
          },
          title: 'A booking checked with Zod',
        },
        bookingCode
      ),
      list(
        '**The values have their types**: a number from a `jl-number-input`, a list from a `jl-tag-input`, true or false from a `jl-checkbox`. The schema needs no `z.coerce`. [Values and reset](/forms/values) lists what each control gives.',
        '**`submit` gets what the schema gives**, typed, its transforms and defaults applied.',
        "**An empty answer is `''`**, not `undefined`; `null` from a number input. Ask for an answer with `.min(1, 'Enter the customer.')`; let an empty one through with `z.email('…').or(z.literal(''))`.",
        '**About two answers at once**: a `refine()` with a `path`, which names the field that shows it.',
        "**The controls' own checks still count**: a `required` or a `max` written on a control is checked too. Where both find something wrong, the schema's message shows."
      )
    ),
    formSection(
      'Zod, Valibot, ArkType…',
      text(
        'The examples of these pages use Zod, and nothing in `checkForm()` is about it. Here is one schema in three libraries: only this file changes, the component and its `checkForm()` stay the same. Older versions work too, from Zod 3.24, Valibot 1.0 and ArkType 2.0, with their own way of writing messages.'
      ),
      code('ts', zodSchema, 'Zod 4'),
      code('ts', valibotSchema, 'Valibot 1'),
      code('ts', arktypeSchema, 'ArkType 3'),
      code(
        'ts',
        `
        checkForm(this._refs.form, {
          schema: Order, // any of the three
          signal: this.killSignal,
          // order: { customer: string; total: number }
          submit: (order) => this.events.emit('save', order),
        });`,
        'The component, whichever it is'
      ),
      note(
        'A library follows Standard Schema when its schemas have a `~standard` property. A schema of your own can have one too: an object with a `validate()` that gives the `value`, or the `issues`, each with its `message` and its `path`.'
      )
    ),
    formSection(
      'Without a schema',
      text(
        'Leave `schema` out, and `checkForm()` writes what the controls check themselves: `required`, `min` and `max`, `pattern`, `type="email"`. The words are the browser\'s or jlib\'s, in their language. Good for a small form; a schema says it in your own words.'
      ),
      formExample(
        {
          draw: () => {
            const { out, show } = shownValues('The values show here.');
            const form = new SubscribeForm();
            form.events.register('save', show);
            return [form, out];
          },
          title: "The controls' own checks",
        },
        subscribeCode
      )
    ),
    formSection(
      'When it checks',
      list(
        '**On submit, first.** Every wrong field gets its error, and the first one the focus. Nothing says "Required" before people have tried.',
        '**In a closed section too.** A `jl-accordion-item`, a `<details>` or a tab that holds a wrong field opens, so its error shows.',
        '**Then as they fix it.** While fields show errors, each change checks them again. No other field gets an error before the next submission.',
        '**Once every answer is right**, `submit` runs. Another submission waits until it is done, so a double press saves once.',
        '**A reset** takes every error away.',
        '**From outside the form**, `check.submit()` submits it as its button does, and resolves once that is over: refused, or `submit` done.'
      )
    ),
    formSection(
      'What the server refuses',
      text(
        "`submit` also gets the check, whose `showErrors()` is for what only the server knows: each message goes under its field, by the control's name, until that field changes. What is about no field goes in a `jl-alert`: given as `alert`, it also shows what a schema says of the whole form, and hides at the next submission."
      ),
      formExample(
        {
          description: `Create "Alpine", a name the server has already; then "Fail", which it does not answer.`,
          draw: () => {
            const { out, show } = shownValues('The project shows here.');
            const form = new ProjectForm();
            form.events.register('create', show);
            return [form, out];
          },
          title: 'A name already taken',
        },
        projectCode
      ),
      note(
        'An error nobody can see stops a form without a word. When there is no field of its name and no `alert`, `checkForm()` throws, and says in the console what it could not show.'
      )
    ),
    formSection(
      'By hand',
      text(
        "`checkForm()` is a help, not a rule: a form can set its fields' `error` itself. Three things to keep: turn off the browser's own messages with `noValidate`, focus the first wrong control, and check again as people fix it."
      ),
      formExample(
        {
          draw: () => {
            const { out, show } = shownValues('The team shows here.');
            const form = new TeamForm();
            form.events.register('save', show);
            return [form, out];
          },
          title: 'A form that checks itself',
        },
        teamCode
      )
    ),
    formSection(
      'When an error does not show',
      table(
        ['What you see', 'Why', 'Do'],
        [
          'A bubble of the browser instead of the text',
          'The form has neither `noValidate` nor `checkForm()`: the browser checks it, and tells no `jl-field`.',
          'Use `checkForm()`, which sets `noValidate`.',
        ],
        [
          'Red, without a text',
          'The control has `invalid`.',
          "Set the field's `error` instead: it sets `invalid`.",
        ],
        [
          'Nothing, and nothing is submitted',
          'The schema has a key no control is named after.',
          "Give the control that `name`; the console says which. The control's `name`, not the field's.",
        ],
        [
          'Nothing, and the form is submitted',
          'The answer is right for the schema: `z.string()` takes an empty text.',
          "Ask for one: `z.string().min(1, '…')`.",
        ],
        [
          'Nothing under a select',
          'It has no `placeholder`, so its first option counts as chosen.',
          'Give it a `placeholder`: nothing is chosen until people choose.',
        ]
      )
    ),
  ],
  title: 'Showing errors',
};
