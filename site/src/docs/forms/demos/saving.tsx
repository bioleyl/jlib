import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlAlert,
  JlButton,
  JlDialog,
  JlField,
  JlInput,
  JlStack,
  toast,
} from '@syware/jlib';
import { z } from 'zod';

import styles from './form.css?inline';
import { createCategory } from './services/categories';

const Category = z.object({ name: z.string().trim().min(1, 'Enter a name.') });

type Category = z.infer<typeof Category>;

export class NewCategory extends Jadis {
  static readonly selector = 'app-new-category';

  private readonly _refs = this.useRefs((ref) => ({
    alert: ref(JlAlert),
    dialog: ref(JlDialog),
    form: ref<HTMLFormElement>('form'),
    save: ref<JlButton>('.save'),
  }));

  templateHtml(): Node {
    return (
      <>
        <JlButton
          variant="primary"
          icon="plus"
          label="New category"
          onPress={() => this.open()}
        />
        <form>
          <JlDialog heading="New category">
            <JlStack>
              <JlAlert tone="danger" hidden />
              <JlField label="Name" required>
                <JlInput name="name" />
              </JlField>
            </JlStack>
            <JlButton
              slot="actions"
              label="Cancel"
              onPress={() => this._refs.dialog.close()}
            />
            <JlButton
              slot="actions"
              class="save"
              type="submit"
              variant="primary"
              label="Create"
            />
          </JlDialog>
        </form>
      </>
    );
  }

  templateCss(): string {
    return styles;
  }

  onConnect(): void {
    checkForm(this._refs.form, {
      alert: this._refs.alert,
      schema: Category,
      signal: this.killSignal,
      submit: (category) => this.create(category),
    });
  }

  /** Empty: a reset takes the answers and the errors of the last time away. */
  private open(): void {
    this._refs.form.reset();
    this._refs.dialog.show();
  }

  private async create(category: Category): Promise<void> {
    this._refs.save.loading.set(true);
    try {
      await createCategory(category);
      this._refs.dialog.close();
      toast({ heading: `${category.name} created`, tone: 'ok' });
    } catch {
      this._refs.alert.description.set(
        'The category was not created. Try again in a moment.'
      );
      this._refs.alert.hidden = false;
    } finally {
      this._refs.save.loading.set(false);
    }
  }
}

NewCategory.register();
