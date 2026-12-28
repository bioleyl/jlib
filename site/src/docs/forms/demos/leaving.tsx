import { Jadis } from '@jadis/core';
import {
  checkForm,
  guardLeave,
  JlButton,
  JlField,
  JlStack,
  JlTextarea,
} from '@syware/jlib';

import styles from './form.css?inline';

import type { RoutedPage } from '@jadis/core';

export class NotePage extends Jadis implements RoutedPage {
  static readonly selector = 'app-note-page';

  // The router asks it before it leaves the page; guarded once connected.
  canLeave = (): Promise<boolean> => Promise.resolve(true);

  // The answers as loaded or last saved: what the form is compared with.
  private _saved: string | undefined;

  private readonly _refs = this.useRefs((ref) => ({
    form: ref<HTMLFormElement>('form'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlField label="Note">
            <JlTextarea
              name="note"
              rows={2}
              value="The door code changes on Monday."
            />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Save" />
          </div>
        </JlStack>
      </form>
    );
  }

  templateCss(): string {
    return styles;
  }

  onConnect(): void {
    this._saved ??= this.answers();
    this.canLeave = guardLeave({
      isDirty: () => this.answers() !== this._saved,
      signal: this.killSignal,
      text: 'Your changes to the note are lost.',
    });
    checkForm(this._refs.form, {
      signal: this.killSignal,
      submit: () => this.save(),
    });
  }

  private save(): void {
    this._saved = this.answers();
  }

  private answers(): string {
    return JSON.stringify([...new FormData(this._refs.form)]);
  }
}

NotePage.register();
