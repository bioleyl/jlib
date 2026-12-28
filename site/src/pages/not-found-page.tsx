import { css } from '@jadis/core';
import { JlElement } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { missingPage } from '../lib/missing-page';
import { currentRoute } from '../services/navigation';
import { PROSE_STYLES } from '../styles/site-styles';
import styles from './not-found-page.css?inline';

const LEADING_SLASH = /^\//;

/** Any address the site does not know. */
export class NotFoundPage extends JlElement {
  static readonly selector = 'site-not-found-page';

  templateHtml(): Node {
    return (
      <div class="page">{missingPage('This page does not exist', currentRoute().replace(LEADING_SLASH, ''))}</div>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${PROSE_STYLES}${styles}`;
  }
}

NotFoundPage.register();
