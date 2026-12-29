import type { JlAlert } from '../molecules/jl-alert';

/** What went wrong with a value: the message, and the way to the part it is about. */
export type SchemaIssue = {
  readonly message: string;
  readonly path?: readonly (PropertyKey | { readonly key: PropertyKey })[] | undefined;
};

export type SchemaResult<Output> =
  | { readonly value: Output; readonly issues?: undefined }
  | { readonly issues: readonly SchemaIssue[] };

/**
 * What schema libraries have in common (Zod, Valibot, ArkType…): the Standard Schema interface, version 1
 * (https://standardschema.dev), whose authors ask to copy it rather than to depend on it.
 */
export type StandardSchema<Input = unknown, Output = Input> = {
  readonly '~standard': {
    readonly version: 1;
    readonly vendor: string;
    readonly validate: (value: unknown) => SchemaResult<Output> | Promise<SchemaResult<Output>>;
    readonly types?: { readonly input: Input; readonly output: Output } | undefined;
  };
};

type SchemaTypes<Schema extends StandardSchema> = NonNullable<Schema['~standard']['types']>;

/** What a schema gives once the values are right. */
export type SchemaOutput<Schema extends StandardSchema> = SchemaTypes<Schema>['output'];

/** The names a schema gives its values: those of the form's controls. */
export type SchemaName<Schema extends StandardSchema> = Extract<keyof SchemaTypes<Schema>['input'], string>;

/** The values of a form's controls, by name. */
export type FormValues = Record<string, unknown>;

type CheckOptions<Values, Name extends string> = {
  /**
   * Takes the values once they are right, and the check, to show what the server refuses. It handles its own failures.
   * When it returns a promise, another submission waits until it is done; anything else it returns is ignored.
   */
  submit: (values: Values, check: FormCheck<Name>) => unknown;
  /** Ends the check, such as the killSignal of the component that holds the form. */
  signal: AbortSignal;
  /** Shows what is wrong with no field in particular. Hidden again at the next submission. */
  alert?: JlAlert;
};

/** What `checkForm()` checks with the controls' own constraints alone. */
export type FormCheckOptions = CheckOptions<FormValues, string> & { schema?: undefined };

/** What `checkForm()` checks with a schema. */
export type SchemaCheckOptions<Schema extends StandardSchema> = CheckOptions<
  SchemaOutput<Schema>,
  SchemaName<Schema>
> & {
  schema: Schema;
};

/** A form being checked. */
export type FormCheck<Name extends string = string> = {
  /**
   * Shows errors found elsewhere, such as what the server refused, under the fields of these names, and focuses the
   * first. Each goes when its field changes.
   */
  showErrors(errors: Partial<Record<Name, string>>): void;
  /**
   * Submits the form as its button does, for a **Save** outside of it, and resolves once that is over: refused, or
   * `submit` done. While a submission runs, it waits for that one.
   */
  submit(): Promise<void>;
};
