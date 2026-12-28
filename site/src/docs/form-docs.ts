import { formPageBySlug, formSlugOf } from './form-pages';

import type { FormDoc } from '../types/form-docs.types';
import type { GuideLink } from '../types/site.types';

// Each page's module loads when it opens, with the schema library its examples use.
const loaders = import.meta.glob<FormDoc>('./forms/*.ts', { import: 'doc' });

/** A page of the forms section with what it says, loaded on demand; none for an address that is no page's. */
export async function loadFormPage(slug: string): Promise<{ page: GuideLink; doc: FormDoc } | undefined> {
  const page = formPageBySlug(slug);
  const doc = page && (await loaders[`./forms/${formSlugOf(page.path)}.ts`]?.());
  return page && doc ? { doc, page } : undefined;
}
