import type { GuideLink } from '../types/site.types';

/** The name of the section, over its pages, in the side navigation and in the search. */
export const FORMS_SECTION = 'Forms';

export const FORMS_PATH = '/forms';

// The site's build finds the routes by their `path: '…'` (vite.config.ts). What a page says loads when it opens
// (docs/forms/<slug>.ts, `overview` for /forms), with the schema library its examples use.
/** The pages of the forms section, in reading order. */
export const FORM_PAGES: readonly GuideLink[] = [
  {
    icon: 'layers',
    keywords: ['form', 'field', 'label', 'hint', 'required', 'name', 'jl-field'],
    label: 'How forms work',
    path: '/forms',
    summary: 'The form, its fields and their controls: what goes where.',
  },
  {
    icon: 'circle-alert',
    keywords: [
      'error',
      'validation',
      'validate',
      'invalid',
      'zod',
      'valibot',
      'arktype',
      'schema',
      'standard schema',
      'checkForm',
    ],
    label: 'Showing errors',
    path: '/forms/errors',
    summary: 'Errors under their fields, from a schema, the controls or the server.',
  },
  {
    icon: 'list',
    keywords: ['FormData', 'value', 'default value', 'initial value', 'reset', 'disabled', 'fieldset'],
    label: 'Values and reset',
    path: '/forms/values',
    summary: 'What each control gives, where a form starts, and what a reset brings back.',
  },
  {
    icon: 'circle-check',
    keywords: ['submit', 'save', 'Enter', 'loading', 'dialog', 'leave', 'unsaved', 'canLeave', 'guardLeave'],
    label: 'Saving and leaving',
    path: '/forms/saving',
    summary: 'Submit buttons, a save that takes time, forms in dialogs, and changes not saved.',
  },
];

const OVERVIEW_SLUG = 'overview';

/** The name of a page's file in docs/forms: `errors` for `/forms/errors`, `overview` for `/forms`. */
export const formSlugOf = (path: string): string => path.slice(FORMS_PATH.length + 1) || OVERVIEW_SLUG;

/** The page at an address' last part, `''` for the section's first. */
export const formPageBySlug = (slug: string): GuideLink | undefined =>
  FORM_PAGES.find((page) => formSlugOf(page.path) === (slug || OVERVIEW_SLUG));
