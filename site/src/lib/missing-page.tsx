import { JlButton } from '@syware/jlib';

import { pageHref } from '../services/navigation';
import { searchBus } from '../services/search';
import { closest } from './closest';
import { pageNames } from './search-commands';

const MAX_CLOSEST = 4;

/** The search, for an address that is near no page. */
function searchButton(): JlButton {
  const button: JlButton = (
    <JlButton icon="search" label="Search the docs" onPress={() => searchBus.emit('open', undefined)} />
  );
  return button;
}

/** What an address without a page shows: the pages it may have meant, by their names, and the search. */
export function missingPage(title: string, wanted: string): HTMLElement {
  document.title = 'Page not found · jlib';
  const near = closest(wanted, pageNames(), MAX_CLOSEST);
  return (
    <article>
      <h1>{title}</h1>
      <p class="lead">
        Nothing here goes by <code>{wanted}</code>. It may have moved, or been mistyped.
      </p>
      {near.length === 0 ? null : (
        <section>
          <h2>Did you mean</h2>
          <ul>
            {near.map((page) => (
              <li>
                <a href={pageHref(page.path)}>{page.label}</a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p>{searchButton()}</p>
      <p>
        Or start from <a href={pageHref('/')}>the introduction</a>,{' '}
        <a href={pageHref('/components')}>the components</a> or <a href={pageHref('/patterns')}>the UX patterns</a>
        .
      </p>
    </article>
  );
}
