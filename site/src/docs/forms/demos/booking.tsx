import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlButton,
  JlDatePicker,
  JlField,
  JlInput,
  JlNumberInput,
  JlStack,
} from '@syware/jlib';
import { z } from 'zod';

import styles from './form.css?inline';

const Booking = z
  .object({
    email: z.email('Enter an email address, like ada@example.com.'),
    from: z.iso.date('Choose the first night.'),
    guests: z
      .number('Enter the number of guests.')
      .int()
      .min(1, 'At least one guest.')
      .max(6, 'Six guests at most.'),
    until: z.iso.date('Choose the day you leave.'),
  })
  // About two fields: `path` says under which one it shows.
  .refine((booking) => booking.from < booking.until, {
    error: 'You leave after the first night.',
    path: ['until'],
  });

type Booking = z.infer<typeof Booking>;

export class BookingForm extends Jadis {
  static readonly selector = 'app-booking-form';

  readonly events = this.useEvents<{ save: Booking }>();

  private readonly _refs = this.useRefs((ref) => ({
    form: ref<HTMLFormElement>('form'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlField label="Email" hint="The confirmation goes there." required>
            <JlInput name="email" type="email" />
          </JlField>
          <JlField label="First night" required>
            <JlDatePicker name="from" />
          </JlField>
          <JlField label="You leave on" required>
            <JlDatePicker name="until" />
          </JlField>
          <JlField label="Guests" required>
            <JlNumberInput name="guests" />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Book" />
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
      schema: Booking,
      signal: this.killSignal,
      submit: (booking) => this.events.emit('save', booking),
    });
  }
}

BookingForm.register();
