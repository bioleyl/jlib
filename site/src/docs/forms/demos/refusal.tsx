import { Jadis } from '@jadis/core';
import {
  checkForm,
  JlAlert,
  JlButton,
  JlField,
  JlInput,
  JlStack,
} from '@syware/jlib';
import { z } from 'zod';

import styles from './form.css?inline';
import { ApiError, createProject } from './services/projects';

import type { FormCheck } from '@syware/jlib';

const Project = z.object({ name: z.string().trim().min(1, 'Enter a name.') });

type Project = z.infer<typeof Project>;

export class ProjectForm extends Jadis {
  static readonly selector = 'app-project-form';

  readonly events = this.useEvents<{ create: Project }>();

  private readonly _refs = this.useRefs((ref) => ({
    alert: ref(JlAlert),
    form: ref<HTMLFormElement>('form'),
  }));

  templateHtml(): Node {
    return (
      <form>
        <JlStack>
          <JlAlert tone="danger" hidden />
          <JlField label="Project name" required>
            <JlInput name="name" />
          </JlField>
          <div class="actions">
            <JlButton type="submit" variant="primary" label="Create project" />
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
      alert: this._refs.alert,
      schema: Project,
      signal: this.killSignal,
      submit: (project, check) => this.create(project, check),
    });
  }

  private async create(
    project: Project,
    check: FormCheck<keyof Project>
  ): Promise<void> {
    try {
      await createProject(project);
      this.events.emit('create', project);
    } catch (error) {
      this.showRefusal(error, check);
    }
  }

  /** Under the fields the server names, in the alert otherwise. */
  private showRefusal(error: unknown, check: FormCheck<keyof Project>): void {
    if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
      check.showErrors(error.fields);
      return;
    }
    this._refs.alert.description.set(
      error instanceof ApiError ? error.message : 'The project was not created.'
    );
    this._refs.alert.hidden = false;
  }
}

ProjectForm.register();
