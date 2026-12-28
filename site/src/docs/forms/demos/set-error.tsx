import { Jadis } from '@jadis/core';
import { JlButton, JlField, JlInput, JlStack } from '@syware/jlib';

import styles from './form.css?inline';

const NOT_AN_EMAIL = 'Enter an email address, like ada@example.com.';

export class ReceiptEmail extends Jadis {
  static readonly selector = 'app-receipt-email';

  private readonly _refs = this.useRefs((ref) => ({ email: ref(JlField) }));

  templateHtml(): Node {
    return (
      <JlStack>
        <JlField
          label="Email"
          hint="We send the receipts there."
          error={NOT_AN_EMAIL}>
          <JlInput name="email" value="ada.example.com" />
        </JlField>
        <div class="actions">
          <JlButton
            label="Show the error"
            onPress={() => this._refs.email.error.set(NOT_AN_EMAIL)}
          />
          <JlButton
            label="Take it away"
            onPress={() => this._refs.email.error.set('')}
          />
        </div>
      </JlStack>
    );
  }

  templateCss(): string {
    return styles;
  }
}

ReceiptEmail.register();
