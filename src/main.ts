import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const RIVERS = ['一級河川','二級河川','湖沼・貯水池','ダム','水位観測地点','流量観測地点','河川整備情報','洪水関連情報'];
const WATER = ['水道事業者','水道普及率','水道料金','浄水場','水道管路の老朽化統計','下水道普及率','下水処理場','下水管路の老朽化統計','上下水道の更新状況'];
const QUALITY = ['河川水質','湖沼水質','地下水質','海域水質','水質観測地点','水質環境基準','水質事故の公式発表'];
const DROUGHT = ['地域別渇水状況','ダム貯水率','降水量の推移','取水制限の公式情報','給水制限の公式情報','節水要請','過去の渇水記録'];

const SOURCES = [
  { name: '国土交通省', url: 'https://www.mlit.go.jp/', note: '河川・ダム・水資源の公式情報' },
  { name: '環境省', url: 'https://www.env.go.jp/', note: '水質・水環境の公式情報' },
  { name: '気象庁 防災情報', url: 'https://www.jma.go.jp/bosai/', note: '降水・洪水関連の公式情報' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '水道・下水道統計' },
];

interface Bookmark { title: string; kind: string; note: string }

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">JAPAN WATER INTELLIGENCE</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">トップ</a>
        <a href="#/rivers">河川・ダム</a>
        <a href="#/water">水道・下水道</a>
        <a href="#/quality">水質</a>
        <a href="#/drought">渇水・水害</a>
        <a href="#/regions">地域別</a>
        <a href="#/bookmarks">ブックマーク</a>
        <a href="#/ai">AI水相談</a>
        <a href="#/sources">データソース</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>JAPAN WATER INTELLIGENCE — 全国水資源・河川・水道・水質・上下水道・渇水情報統合プラットフォーム</p>
    <p>開発・運用は完全無料です。出典・更新日時を表示します。</p>
  </footer>`;
const rootElement = app.querySelector<HTMLElement>('#page-root');
if (!rootElement) throw new Error('#page-root が見つかりません');
const root: HTMLElement = rootElement;

function notice(): HTMLElement {
  return el('p', 'lead', '非公開の水道施設の詳細構造や脆弱性情報は公開しません。水質測定値だけで飲用可否を判断せず、緊急時は気象庁・自治体などの最新公式情報を優先してください。');
}

function loadBookmarks(): Bookmark[] {
  try {
    const parsed = JSON.parse(localStorage.getItem('japan-water-intelligence:bookmarks') ?? '[]') as Bookmark[];
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

function sourceCards(): HTMLElement {
  const grid = el('div', 'card-grid');
  for (const source of SOURCES) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '公式ページを開く');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', '取得状況：公式ページへのリンク（自動取得は利用条件確認後に段階実装）'), link);
    grid.append(card);
  }
  return grid;
}

function renderHome(): void {
  const page = el('section', '');
  page.append(el('h1', '', '日本全国の水の状態と流れを、見える化する'), notice());
  const grid = el('div', 'card-grid');
  const cards: Array<[string, string, string]> = [
    ['河川・ダム情報', '河川・湖沼・ダムの案内', '#/rivers'],
    ['水道・下水道情報', '事業者・普及率・老朽化統計', '#/water'],
    ['水質情報', '河川・湖沼・地下水の水質', '#/quality'],
    ['渇水・水害情報', '渇水状況・取水制限・洪水関連', '#/drought'],
    ['地域別水資源情報', '47都道府県の水情報', '#/regions'],
    ['ブックマーク', '河川・施設を保存（このブラウザ内）', '#/bookmarks'],
    ['AI水相談', '水資源・水質・渇水の整理補助', '#/ai'],
    ['データソース', '公的情報源と利用条件', '#/sources'],
    ['運用方針', '安全性配慮と無料運用', '#/about'],
  ];
  for (const [title, text, href] of cards) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '開く');
    link.href = href;
    card.append(el('h3', '', title), el('p', '', text), link);
    grid.append(card);
  }
  page.append(grid);
  root.replaceChildren(page);
}

function categorySearch(title: string, lead: string, items: string[], placeholder: string): void {
  const page = el('section', '');
  page.append(el('h1', '', title), notice(), el('p', '', lead));
  const search = el('input', 'input');
  search.placeholder = placeholder;
  search.setAttribute('aria-label', placeholder);
  const list = el('div', 'card-grid');
  const sources = sourceCards();
  const draw = () => {
    list.replaceChildren();
    const q = search.value.trim();
    for (const item of items.filter((i) => !q || i.includes(q))) {
      const card = el('article', 'card');
      card.append(el('h3', '', item), el('p', '', '観測・統計情報：未取得（公式ページで確認）'),
        el('p', 'meta', '出典・更新日時：未確認。実測値・推計値・予測値を区別します。'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する項目がありません。'));
    for (const card of Array.from(sources.children) as HTMLElement[]) {
      card.style.display = !q || (card.textContent ?? '').includes(q) ? '' : 'none';
    }
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list, sources);
  root.replaceChildren(page);
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別水資源情報'), notice(),
    el('p', '', 'データが取得できない地域は未収録であることを明示します。行政区域と流域・水道事業区域は別々に管理します。'));
  const search = el('input', 'input');
  search.placeholder = '都道府県名で検索';
  search.setAttribute('aria-label', '都道府県名で検索');
  const list = el('div', 'card-grid');
  const draw = () => {
    list.replaceChildren();
    for (const pref of PREFECTURES.filter((p) => p.includes(search.value.trim()))) {
      const card = el('article', 'card');
      card.append(el('h3', '', pref), el('p', '', '水資源・河川・上下水道情報：未取得（公式ページで確認）'));
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  draw();
  page.append(search, list);
  root.replaceChildren(page);
}

function renderBookmarks(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'ブックマーク・調査メモ'), notice(),
    el('p', '', 'ブックマークはこのブラウザ内にのみ保存されます。非公開の施設情報は登録しないでください。'));
  const key = 'japan-water-intelligence:bookmarks';
  let items = loadBookmarks();
  const card = el('div', 'card');
  const draw = () => {
    card.replaceChildren();
    if (!items.length) card.append(el('p', '', 'ブックマークはまだありません。'));
    for (const item of items) {
      const row = el('div', 'row task-row');
      const del = el('button', 'button secondary', '削除');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!window.confirm(`「${item.title}」を削除しますか？`)) return;
        items = items.filter((x) => x !== item);
        localStorage.setItem(key, JSON.stringify(items));
        draw();
      });
      row.append(el('span', '', `${item.title}／種類：${item.kind}／メモ：${item.note || '未入力'}`), del);
      card.append(row);
    }
  };
  draw();
  const form = el('form', 'form');
  const title = el('input', 'input'); title.required = true; title.placeholder = '河川・ダム・地域の名称';
  const kind = el('select', 'input');
  for (const k of ['河川', 'ダム', '水道・下水道', '水質', '渇水', 'その他']) {
    const opt = el('option', '', k); opt.value = k; kind.append(opt);
  }
  const note = el('input', 'input'); note.placeholder = 'メモ・公式URL';
  const add = el('button', 'button', '保存する'); add.type = 'submit';
  form.append(title, kind, note, add);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    items.unshift({ title: title.value.trim(), kind: kind.value, note: note.value.trim() });
    localStorage.setItem(key, JSON.stringify(items));
    draw();
    form.reset();
  });
  page.append(card, form);
  root.replaceChildren(page);
}

function renderAi(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'AI水相談'), notice(),
    el('p', '', 'AIは水道水の飲用安全性を保証せず、渇水・断水・洪水の発生を公式情報なしに断定しません。'));
  const form = el('form', 'form');
  const input = el('input', 'input');
  input.required = true;
  input.placeholder = '相談を入力（例：地域の渇水状況を調べたい）';
  input.setAttribute('aria-label', '水の相談');
  const button = el('button', 'button', '案内文を作成'); button.type = 'submit';
  const result = el('div', 'card');
  result.append(el('p', '', '相談を入力すると、確認項目の整理と、ブラウザ版AIへ貼り付けるための指示文を作成します。'));
  form.append(input, button);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = input.value.trim();
    result.replaceChildren(
      el('h3', '', '確認項目の整理（AI参考・未確認）'),
      el('p', '', `相談内容：${q}`),
      el('p', '', '確認すること：対象地域・流域、観測地点、観測日時、実測値と推計値の区別、水質基準と環境基準の区別、公式発表の発表元と発表時刻。'),
      el('p', 'meta', '以下の指示文をブラウザ版AIに貼り付けると、情報整理の補助に使えます。飲用可否や災害発生を断定させないでください。'),
      el('p', '', `次の水に関する相談について、公開情報の確認項目と整理だけを行ってください。飲用安全性や渇水・洪水の発生を断定せず、公式情報で確認すべき点を明示してください。相談：${q}`),
    );
  });
  page.append(form, result);
  root.replaceChildren(page);
}

function renderSources(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'データソース・更新状況'), notice(),
    el('p', '', '国土交通省、環境省、気象庁、自治体の公開データを優先して調査します。ライセンスと取得制限を確認し、無断スクレイピングはしません。'),
    sourceCards());
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動アップグレード・自動チャージは禁止し、無料枠を超えた場合は処理を停止します。'),
    el('p', '', '重要インフラの非公開情報は公開対象にしません。公開情報の組み合わせで脆弱性が推測できる場合は公開範囲を制限します。'),
    el('p', '', '時系列データの欠損を架空の数値で補完しません。'));
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/rivers')) categorySearch('河川・ダム情報', '公開されている範囲の情報のみを取り扱います。', RIVERS, '河川・ダムで検索（例：ダム）');
  else if (hash.startsWith('#/water')) categorySearch('水道・下水道情報', '水道料金は口径・使用量・地域・料金体系などの条件を明示して比較します。', WATER, '上下水道で検索（例：料金）');
  else if (hash.startsWith('#/quality')) categorySearch('水質情報', '水質基準・環境基準・検査項目の違いを区別して表示します。', QUALITY, '水質で検索（例：河川）');
  else if (hash.startsWith('#/drought')) categorySearch('渇水・水害情報', '渇水情報は公式発表・観測値・推計を分けて表示します。', DROUGHT, '渇水で検索（例：貯水率）');
  else if (hash.startsWith('#/regions')) renderRegions();
  else if (hash.startsWith('#/bookmarks')) renderBookmarks();
  else if (hash.startsWith('#/ai')) renderAi();
  else if (hash.startsWith('#/sources')) renderSources();
  else if (hash.startsWith('#/about')) renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
