// The screen the introduction shows: a list of articles as SyWare's own apps lay one out (the lists pattern), written
// in HTML like a page would. It loads once the introduction shows, with the components it writes.

const COLUMNS = JSON.stringify([
  { key: 'article', label: 'Article', sortable: true },
  { align: 'end', key: 'stock', label: 'In stock', sortable: true },
]);

const ROWS = JSON.stringify([
  { article: 'Filter paper, size 4', stock: 6 },
  { article: 'Espresso cups, white', stock: 48 },
  { article: 'Oat milk, 1 litre', stock: 132 },
  { article: 'House blend, 250 g', stock: 210 },
]);

export const HOME_DEMO_HTML = `
  <div class="demo-head">
    <div>
      <p class="demo-title">Stock</p>
      <p class="demo-sub">Lausanne warehouse</p>
    </div>
    <jl-button variant="primary" icon="plus" size="sm" label="New order"></jl-button>
  </div>
  <div class="demo-stats">
    <jl-stat label="Articles" value="184"></jl-stat>
    <jl-stat label="Running low" value="7" tone="warn"></jl-stat>
  </div>
  <div class="demo-tools">
    <jl-search label="Search articles" placeholder="Search articles" size="sm"></jl-search>
    <jl-segmented label="Shown" size="sm" value="all"
      options='[{"value":"all","label":"All"},{"value":"low","label":"Low"}]'></jl-segmented>
  </div>
  <jl-table label="Stock" row-key="article" sort-key="stock" sort-direction="asc" selectable selected='["Filter paper, size 4"]'
    columns='${COLUMNS}' rows='${ROWS}'></jl-table>
  <jl-alert tone="warn" heading="Filter paper runs out on Thursday"></jl-alert>`;
