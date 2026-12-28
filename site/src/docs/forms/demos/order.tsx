import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlButton,
  JlField,
  JlInput,
  JlNumberInput,
  JlSelect,
  JlStack,
  JlSwitch,
} from '@syware/jlib';
import { z } from 'zod';

import styles from './form.css?inline';

const CATEGORIES = [
  { label: 'Spare parts', value: 'parts' },
  { label: 'Tools', value: 'tools' },
];

// Each key is the name of a control, each message what its field says.
const Order = z.object({
  category: z.enum(['parts', 'tools'], 'Choose a category.'),
  customer: z
    .string()
    .trim()
    .min(1, 'Enter the customer, as on their invoices.'),
  express: z.boolean(),
  total: z
    .number('Enter the total, like 120.50.')
    .positive('The total is more than 0.'),
});

type Order = z.infer<typeof Order>;

export class OrderForm extends Jadis {
  static readonly selector = 'app-order-form';

  readonly events = this.useEvents<{ save: Order }>();

  private readonly _refs = this.useRefs((ref) => ({
    form: ref<HTMLFormElement>('form'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlField label="Customer" required>
            <JlInput name="customer" />
          </JlField>
          <JlField label="Category" required>
            <JlSelect
              name="category"
              placeholder="Choose a category"
              options={CATEGORIES}
            />
          </JlField>
          <JlField label="Total" hint="In Swiss francs." required>
            <JlNumberInput name="total" step={0.05} />
          </JlField>
          <JlSwitch name="express" label="Express delivery" />
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Create order" />
            <JlButton type="reset" label="Reset" />
          </div>
        </JlStack>
      </form>
    );
  }

  templateCss(): string {
    return styles;
  }

  onConnect(): void {
    checkForm(this._refs.form, {
      schema: Order,
      signal: this.killSignal,
      submit: (order) => this.events.emit('save', order),
    });
  }
}

OrderForm.register();
