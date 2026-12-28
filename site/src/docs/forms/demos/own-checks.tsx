import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlButton,
  JlCheckbox,
  JlChipGroup,
  JlField,
  JlInput,
  JlStack,
} from '@syware/jlib';

import styles from './form.css?inline';

import type { FormValues } from '@syware/jlib';

const TOPICS = [
  { label: 'News', value: 'news' },
  { label: 'Offers', value: 'offers' },
];

export class SubscribeForm extends Jadis {
  static readonly selector = 'app-subscribe-form';

  readonly events = this.useEvents<{ save: FormValues }>();

  private readonly _refs = this.useRefs((ref) => ({
    form: ref<HTMLFormElement>('form'),
  }));

  templateHtml(): Node {
    // `required` on the field draws the asterisk, on the control it asks for an answer.
    return (
      <form>
        <JlStack>
          <JlField label="Email" required>
            <JlInput name="email" type="email" required />
          </JlField>
          <JlField label="Topics" required>
            <JlChipGroup name="topics" options={TOPICS} multiple required />
          </JlField>
          <JlField>
            <JlCheckbox name="terms" label="I accept the terms" required />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Subscribe" />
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
      signal: this.killSignal,
      submit: (values) => this.events.emit('save', values),
    });
  }
}

SubscribeForm.register();
