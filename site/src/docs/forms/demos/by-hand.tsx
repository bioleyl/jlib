import { Jadis } from '@jadis/core';
import { JlButton, JlField, JlInput, JlStack } from '@syware/jlib';

import styles from './form.css?inline';

export class TeamForm extends Jadis {
  static readonly selector = 'app-team-form';

  readonly events = this.useEvents<{ save: { name: string } }>();

  private readonly _refs = this.useRefs((ref) => ({
    field: ref(JlField),
    form: ref<HTMLFormElement>('form'),
    name: ref(JlInput),
  }));

  templateHtml(): Node {
    return (
      <form noValidate>
        <JlStack>
          <JlField label="Team name" required>
            <JlInput name="name" onInput={() => this.checkAgain()} />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Create team" />
          </div>
        </JlStack>
      </form>
    );
  }

  templateCss(): string {
    return styles;
  }

  onConnect(): void {
    this.on(this._refs.form, 'submit', (event) => {
      event.preventDefault();
      this.save();
    });
  }

  private save(): void {
    if (!this.check()) {
      this._refs.name.focus();
      return;
    }
    this.events.emit('save', { name: this.typedName() });
  }

  /** Writes what is wrong under the field; whether the name can be sent. */
  private check(): boolean {
    const missing = this.typedName() === '';
    this._refs.field.error.set(missing ? 'Enter a name.' : '');
    return !missing;
  }

  private checkAgain(): void {
    if (this._refs.field.error.get() !== '') {
      this.check();
    }
  }

  private typedName(): string {
    return this._refs.name.value.get().trim();
  }
}

TeamForm.register();
