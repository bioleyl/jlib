# Forms

jlib's controls are form-associated custom elements: inside a `<form>` they behave like native fields, though their
inner input lives in a shadow root. A form is a real form of `JlField`s around named controls.

## Contents

- The controls
- A field
- Reading the values
- Checking answers
- What the server refuses
- A form in a dialog
- Leaving a form
- Traps

## The controls

| For | Component | Value |
|---|---|---|
| A line of text, an email, a password | `JlInput` (`type`) | `string` |
| Several lines | `JlTextarea` (`autosize`, `maxlength` with a counter) | `string` |
| A number with bounds | `JlNumberInput` (`min`, `max`, `step`) | `number \| null` |
| One choice in a list | `JlSelect<Value>` | `Value \| ''` |
| One choice in a long list, typed to narrow | `JlCombobox` (`allowCustom`) | `string` |
| One choice the server finds as people type (a record among thousands) | `JlCombobox` with `filter="none"` | `string` |
| Several choices from a long list, or from the server | `JlMultiCombobox` | `string[]` |
| One choice among a few, all in view | `JlRadioGroup<Value>` (`variant="cards"`), `JlSegmented<Value>` | `Value` |
| Several choices at once | `JlChipGroup<Value>` with `multiple` | `Value[]` |
| On or off, applied at once | `JlSwitch` | `checked` |
| A box to tick (terms, a choice in a list) | `JlCheckbox` | `checked` |
| A date | `JlDatePicker` | ISO `yyyy-mm-dd` |
| Files | `JlFileDrop` (`accept`, `maxSize`, `multiple`) | `File[]` |
| Short texts people write, as chips | `JlTagInput` (`suggestions`) | `string[]` |
| Several values, a row each | `JlInputList` | `string[]` |
| A score | `JlRating` | `number` |
| A number by dragging | `JlSlider` | `number` |

Each control's reference has its inputs (`name`, `required`, `disabled`, `invalid`…) and events (`input` as people
type, `change` once committed).

A combobox whose options come from the server shows them as given with `filter="none"` (it would filter the
server's answer again by the typed text, hiding what the server found without accents or by another field). Listen to
`input`, which `debounce` holds back while people type; set `loading` while the answer comes, then the options and
`loading` back. The combobox shows the options set last: an answer for a text typed over since sets nothing on the
box, neither `options`, nor `emptyText`, nor `loading` (a `finally` checks too), or it clears the newer results and
stops their spinner. A chosen option keeps its label when the options change, so give the options of a value set
from outside once, with it.

```tsx
<JlCombobox
  label="Creator"
  filter="none"
  debounce={250}
  emptyText="No agent by that name"
  onInput={(text) => void this.findAgents(text)}
  onChange={(id) => this.setCreator(id)}
/>
```

```ts
private async findAgents(text: string): Promise<void> {
  const ask = ++this._asked.last; // the answer of a text typed over since is dropped
  this._refs.creator.loading.set(true);
  try {
    const agents = await api.agents({ search: text });
    if (ask === this._asked.last) {
      this._refs.creator.options.set(agents.map((agent) => ({ label: agent.name, value: agent.id })));
    }
  } finally {
    if (ask === this._asked.last) {
      this._refs.creator.loading.set(false);
    }
  }
}
```

`JlMultiCombobox` holds several values, as chips in the field: `value` and `change` are `string[]`. A choice adds
the option and keeps the list open, choosing it again, its chip's × or Backspace in the empty field takes it out; it
takes `filter`, `loading` and `debounce` as `JlCombobox` does. `JlTagInput` is for texts people write; values chosen
among options are a multi-combobox's.

## A field

```tsx
<JlStack>
  <JlField label="Job number" hint="As on the work order: CH-2026-0160." required>
    <JlInput name="job" required />
  </JlField>
  <JlField label="Category">
    <JlSelect<Category> name="category" options={CATEGORIES} placeholder="Choose a category" />
  </JlField>
</JlStack>
```

- `JlField` gives the control its label (pressing it focuses the control, and it names the control for screen
  readers), a `hint` under it, and an `error` that replaces the hint and draws the control invalid, whichever jl-*
  control it is (but a `JlSearch`). Screen readers say the hint or the error with the control: write no `aria-describedby`.
- A value the app accepts but remarks on ("Another project has this name.") takes the field's `warning`: the control
  stays valid, the form can be sent, and the hint stays. An `error` shows in its place until it is cleared.
- A `placeholder` says what to do ("Choose a category"); an example of an answer goes in the `hint`, or it looks like one
  already given. A disabled control shows none.
- `required` on the field draws the asterisk; `required` on the control makes the form check it.
- `orientation="horizontal"` puts the label beside the control, for settings.
- A form's fields stand in a `JlStack`, which spaces them evenly; groups under `h3` headings, or in
  `JlAccordionItem`s for long forms.

## Reading the values

- `new FormData(form)` holds every named control's value, like native fields: a `JlChipGroup multiple`, a
  `JlMultiCombobox`, a `JlTagInput`, a `JlInputList` or a `JlFileDrop` gives several entries of one name (`data.getAll('tags')`).
- Or read each control: `input.value.get()`, `number.value.get()` (a number, or `null`), `chips.value.get()`.
- `reset` brings back the values written as attributes (see [Traps](#traps)); a disabled `<fieldset>` disables the
  controls in it and leaves them out of the data.
- `jl-select`'s empty value means "nothing chosen": a real choice needs a value of its own (`head`, not `''`).

## Checking answers

`checkForm` checks a form as SyWare's forms do: when it is submitted, then at each change while fields show errors. It
writes each message under its `JlField`, focuses the first wrong control, and calls `submit` once all is right.

```ts
import { checkForm } from '@syware/jlib';
import { z } from 'zod';

const Order = z
  .object({
    customer: z.string().trim().min(1, 'Enter the customer, as on their invoices.'),
    from: z.iso.date('Choose the first day.'),
    total: z.number('Enter the total, like 120.50.').positive('The total is more than 0.'),
    until: z.iso.date('Choose the last day.'),
  })
  .refine((order) => order.from <= order.until, { error: 'It ends after it starts.', path: ['until'] });

// In onConnect.
checkForm(this._refs.form, {
  alert: this._refs.alert, // a JlAlert, for what is about no field
  schema: Order,
  signal: this.killSignal,
  submit: (order, check) => this.save(order, check), // typed: z.output<typeof Order>
});
```

- The schema's keys are the controls' `name`s; its messages are what the fields say, so write them for people: "Enter
  the job number, like CH-2026-0160", never "Invalid".
- Any library that follows Standard Schema works (Zod from 3.24, Valibot from 1.0, ArkType from 2.0): use the one the app has. The app installs it: jlib
  depends on none.
- Values come typed from the controls: a number (`null` while empty), a list, a boolean. No `z.coerce`. An empty text is
  `''`: `.min(1, '…')` asks for an answer, `.or(z.literal(''))` lets an empty one through a format. A disabled control is
  left out: its key is `.optional()`.
- Without `schema`, the controls' own checks (`required`, `min`, `type="email"`…) are written under the fields, in the
  browser's words or jlib's. With one, they still count, after the schema's messages.
- Every control goes in a `JlField`, a checkbox too (a field without a label). A message with no field of its name goes
  in `alert`; without an `alert`, `checkForm` throws rather than refuse in silence.
- A wrong field in a closed `JlAccordionItem`, `<details>` or tab has its section opened, one around the form too.
- A **Save** outside the form: `const check = checkForm(…)`, then `await check.submit()`, which resolves once refused or done.
- A control of the app's own is checked too once it extends `JlFormControl`, with its answer in a `value`, `values`, `checked` or
  `files`, a `name`, and an `invalid` input that its field sets. One inside another component's shadow root is not seen: keep
  the form and its named controls in one view.
- It sets `noValidate`, takes no second submission while `submit` runs, and clears its errors at a reset.
- By hand: `field.error.set('…')`, and `''` to clear. A form in a `JlDialog` or a `JlDrawer` opens with the focus on its
  first control: focus nothing yourself, or write `autofocus` on another one (`<JlInput name="total" autofocus />`).

## What the server refuses

An error about a field goes under that field, with the check `submit` gets: `check.showErrors({ customer: 'No customer has this name.' })`, where it
stays until that field changes. Anything else goes in the form's `JlAlert`, at its top or above a dialog's buttons. Never
a toast: the toast goes, the form stays.

## A form in a dialog

A small thing created or changed where it is listed: its fields in a `JlDialog`, **Cancel** and the action in its
`actions` slot. The `<form>` goes around the dialog, so the buttons in its footer are in the form too: a
`JlButton type="submit"` submits it, and so does Enter in a field, as in a native form.

```tsx
// src/pages/new-order-dialog.tsx
import { Jadis } from '@jadis/core';
import { checkForm, JlAlert, JlButton, JlDialog, JlField, JlInput, JlNumberInput, JlStack } from '@syware/jlib';
import { z } from 'zod';

import { ApiError, createOrder } from '../services/orders';

import type { FormCheck } from '@syware/jlib';
import type { NewOrder, Order } from '../types/order.types';

const NewOrderAnswers = z.object({
  customer: z.string().trim().min(1, 'Enter the customer, as on their invoices.'),
  total: z.number('Enter the total, like 120.50.').positive('The total is more than 0.'),
});

/** Creates an order: its fields checked on submit, the server's refusals where they belong. */
export class NewOrderDialog extends Jadis {
  static readonly selector = 'app-new-order-dialog';

  readonly events = this.useEvents<{ created: Order; close: undefined }>();

  private readonly _refs = this.useRefs((ref) => ({
    alert: ref(JlAlert),
    dialog: ref(JlDialog),
    form: ref<HTMLFormElement>('form'),
    save: ref<JlButton>('.save'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlDialog
          heading="New order"
          description="It is created open; its lines are added on its page."
          onClose={() => this.events.emit('close')}
        >
          <JlStack>
            <JlAlert tone="danger" hidden />
            <JlField label="Customer" required>
              <JlInput name="customer" autocomplete="organization" />
            </JlField>
            <JlField label="Total" hint="In Swiss francs." required>
              <JlNumberInput name="total" step={0.05} />
            </JlField>
          </JlStack>
          <JlButton slot="actions" label="Cancel" onPress={() => this._refs.dialog.close()} />
          <JlButton slot="actions" class="save" type="submit" variant="primary" label="Create order" />
        </JlDialog>
      </form>
    );
  }

  onConnect(): void {
    checkForm(this._refs.form, {
      alert: this._refs.alert,
      schema: NewOrderAnswers,
      signal: this.killSignal,
      submit: (order, check) => this.create(order, check),
    });
  }

  /** Opens the dialog, empty: a reset takes the errors of the last time away too. */
  open(): void {
    this._refs.form.reset();
    this._refs.dialog.show();
  }

  private async create(order: NewOrder, check: FormCheck<keyof NewOrder>): Promise<void> {
    this._refs.save.loading.set(true);
    try {
      const created = await createOrder(order, this.killSignal);
      this._refs.dialog.close();
      this.events.emit('created', created);
    } catch (error) {
      this.showRefusal(error, check);
    } finally {
      this._refs.save.loading.set(false);
    }
  }

  /** What the server refused: under its field when it names one, above the fields otherwise. */
  private showRefusal(error: unknown, check: FormCheck<keyof NewOrder>): void {
    if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
      check.showErrors(error.fields);
      return;
    }
    this._refs.alert.description.set(error instanceof ApiError ? error.message : 'The order was not created.');
    this._refs.alert.hidden = false;
  }
}

NewOrderDialog.register();
```

The page that lists orders places it once and opens it from its primary action; once created, the new order opens
on its own page ([recipes.md](recipes.md#a-list-page-that-creates)).

## Leaving a form

A page with a form asks before it is left with changes not saved: "Leave without saving?", **Keep editing**,
**Leave**, in jlib's texts. `guardLeave` asks when the tab closes or reloads (the browser's own question), and gives
the page's `canLeave`, which the Jadis router calls before it leaves the page, for a link or Back, and waits for:

```tsx
import type { RoutedPage } from '@jadis/core';

export class ArticlePage extends Jadis implements RoutedPage {
  static readonly selector = 'app-article-page';

  // Asked by the router before it leaves; guarded once connected.
  canLeave = (): Promise<boolean> => Promise.resolve(true);

  onConnect(): void {
    this.canLeave = guardLeave({
      isDirty: () => this.formData() !== this._saved.data,
      signal: this.killSignal,
      text: 'Your changes to the article are lost.',
    });
  }
}
```

- `isDirty` compares the form with what was loaded or last saved; after a save, update what it compares with.
- `heading`, `text`, `leaveLabel` and `stayLabel` change what it asks, in the app's words.
- Back reaches the router only within the app: a page loaded directly is left by the browser, which asks its own
  question.
- A dialog with changes asks the same before it closes; keep what people typed after a failed save.

The whole page is in [recipes.md](recipes.md#a-settings-form-that-guards-its-changes).

## Traps

- A `JlButton` submits the form around it (`type="submit"`); a native `<button>` inside a shadow root cannot reach a
  form outside it. Keep the form and its buttons in the same view.
- `invalid` on a control draws it in the danger colour without a message: use the field's `error`, which sets it.
- A reset goes back to the `value` **attribute**. In JSX, `value="…"` sets the property, which a reset forgets: set
  the values again after `reset()`, or write the starting value with `setAttribute('value', …)`.
- Enter in a field of one line submits its form, as in a native one: `JlInput`, `JlNumberInput`, `JlDatePicker`,
  `JlSearch`, and `JlCombobox` or `JlTagInput` when Enter chose or added nothing (a `JlInput` fires `enter` first). In
  jlib 0.11.1 and before it did not, and apps wrote `onEnter={() => form.requestSubmit()}` on their fields: remove it
  when updating, or the form submits twice.
- A `JlSelect` without a `placeholder` counts as answered: it shows and sends its first option.
- `JlField` names its control: don't give the control a `label` of its own as well.
- jsdom keeps no form value for form-associated elements: test what the view reads from the controls, and the
  submission in a browser ([testing.md](testing.md)).
