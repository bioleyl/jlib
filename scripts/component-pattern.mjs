// How the scripts find the components in the source files.

// A class can take type parameters, and so can its base: `export class JlTable<Row extends object = TableRow> extends
// JlElement {`, `export class JlCombobox extends JlComboboxBase<string> {`.
export const COMPONENT_PATTERN =
  /export class (\w+)(?:<[^{]*>)? extends \w+(?:<[^{]*>)? \{\s+static readonly selector = '([\w-]+)'/g;
