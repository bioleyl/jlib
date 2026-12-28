// Stands for a service of the app: its server has a project named Alpine, and breaks on Fail.
const ANSWER_MS = 500;
const TAKEN = 'alpine';
const BROKEN = 'fail';

/** What the server refused: why, and what is wrong with each field it names. */
export class ApiError extends Error {
  readonly fields: Readonly<Record<string, string>>;

  constructor(message: string, fields: Readonly<Record<string, string>> = {}) {
    super(message);
    this.fields = fields;
  }
}

export async function createProject({ name }: { name: string }): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ANSWER_MS));
  if (name.toLowerCase() === TAKEN) {
    throw new ApiError('Not created', {
      name: 'A project already has this name.',
    });
  }
  if (name.toLowerCase() === BROKEN) {
    throw new ApiError(
      'The project was not created: the server does not answer.'
    );
  }
}
