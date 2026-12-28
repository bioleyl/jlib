import { Jadis } from '@jadis/core';
import { JlButton, JlField, JlInput, JlStack } from '@syware/jlib';

import styles from './form.css?inline';

export class CustomerForm extends Jadis {
  static readonly selector = 'app-customer-form';

  /** The customer the form is about: its answers start from it, and a reset brings them back. */
  readonly customer = this.useChange({ email: '', name: '' }, (customer) => {
    this._refs.name.setAttribute('value', customer.name);
    this._refs.email.setAttribute('value', customer.email);
  });

  private readonly _refs = this.useRefs((ref) => ({
    email: ref<JlInput>('.email'),
    name: ref<JlInput>('.name'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlField label="Customer name">
            <JlInput class="name" name="name" />
          </JlField>
          <JlField label="Invoices go to">
            <JlInput class="email" name="email" type="email" />
          </JlField>
          <div class="actions">
            <JlButton type="reset" label="Reset" />
          </div>
        </JlStack>
      </form>
    );
  }

  templateCss(): string {
    return styles;
  }
}

CustomerForm.register();
