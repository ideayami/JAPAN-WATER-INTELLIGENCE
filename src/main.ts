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


const DATA_DATE = '2026-12-20';
interface DatasetMeta { id: string; title: string; count: number; files: string[]; source: string; sourceUrl: string; period: string; license: string; note: string }
const DATASETS: DatasetMeta[] = [
  { id: 'rivers', title: '一級水系一覧', count: 109, files: ['data/rivers109.json'], source: '国土交通省 水文水質データベース「全国109の一級水系」', sourceUrl: 'https://www1.river.go.jp/md-view/contents/info-workbook/transition/doc/national109.md', period: '掲載時点（取得日時点）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '所管部局別の一覧を表形式に加工して作成。' },
  { id: 'lakes', title: '湖沼・貯水池（国土数値情報）', count: 556, files: ['data/lakes.json'], source: '国土交通省 国土数値情報ダウンロードサイト 湖沼データ（W09）', sourceUrl: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-W09-v2_2.html', period: 'データ基準年 2005年（平成17年）9月1日時点', license: '使用許諾条件「商用可」（出典表示）', note: '湖沼名・行政区域コード・最大水深・水面標高を抽出し、座標は範囲の中心点に加工。最大水深等が空欄のものは未収録として表示。' },
  { id: 'osm', title: 'ダム・滝・湧水（OpenStreetMap）', count: 3359, files: ['data/osm-water-1.json','data/osm-water-2.json','data/osm-water-3.json','data/osm-water-4.json'], source: 'OpenStreetMap contributors（Overpass APIで取得）', sourceUrl: 'https://www.openstreetmap.org/copyright', period: 'OSMデータ 2026-12-20時点', license: 'ODbL 1.0（© OpenStreetMap contributors と出典表示）', note: '名称のあるダム1,423件・滝1,226件・湧水710件。日本国外とみられるもの・重複を除外して加工。位置・名称は投稿データのため公式情報ではない。' },
  { id: 'bathing', title: '水浴場水質調査結果', count: 731, files: ['data/bathing-1.json','data/bathing-2.json','data/bathing-3.json'], source: '環境省「令和8年度 水浴場（開設前）水質調査結果」', sourceUrl: 'https://www.env.go.jp/water/suiyoku_cho/index.html', period: '調査実施 2026年4月上旬〜6月上旬（開設前）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '冊子PDFの第2表を抽出して加工。判定件数（AA478・A112・B136・C5）は公式集計と一致を確認。市町村名が抽出できなかった65件は未確認と表示。開設前の調査であり現在の水質・遊泳可否を示すものではない。' },
  { id: 'amedas', title: 'アメダス観測地点', count: 1286, files: ['data/amedas-1.json','data/amedas-2.json','data/amedas-3.json'], source: '気象庁ホームページ（アメダス地点表）', sourceUrl: 'https://www.jma.go.jp/bosai/amedas/', period: '取得日時点の地点表', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '地点名・読み・地点番号・緯度経度・標高を抽出して加工。降水量等の観測値そのものは未収録。' },
  { id: 'pref', title: '都道府県別 水道・下水道統計', count: 47, files: ['data/pref-stats.json'], source: '国土交通省「水道の基本統計」令和6年度／「令和6年度末の汚水処理人口普及状況」資料2-1', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/watersupply/stf_seisakunitsuite_bunya_topics_bukyoku_kenkou_suido_database_kihon_index.html', period: '令和6年度末（2025年3月31日現在）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '都道府県別の総人口・現在給水人口・水道普及率・水道の種類別箇所数・下水道処理人口普及率を抽出して加工。' },
];
const dataCache = new Map<string, Promise<Record<string, unknown>[]>>();
function loadData(files: string[]): Promise<Record<string, unknown>[]> {
  const key = files.join(',');
  let cached = dataCache.get(key);
  if (!cached) {
    cached = Promise.all(files.map(async (file) => {
      const res = await fetch(file);
      if (!res.ok) throw new Error(`データ取得に失敗しました（${res.status}）`);
      return (await res.json()) as Record<string, unknown>[];
    })).then((parts) => parts.flat());
    dataCache.set(key, cached);
  }
  return cached;
}
function fmtNum(value: unknown): string {
  return typeof value === 'number' ? value.toLocaleString('ja-JP') : String(value ?? '未確認');
}
function datasetNote(meta: DatasetMeta): HTMLElement {
  const box = el('div', 'card');
  const link = el('a', '', meta.source);
  link.href = meta.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
  box.append(el('p', 'meta', `収録件数：${meta.count.toLocaleString('ja-JP')}件／取得日：${DATA_DATE}／対象期間・基準時点：${meta.period}`),
    el('p', 'meta', '出典：'), el('p', 'meta', `利用条件：${meta.license}`), el('p', 'meta', `加工・注意：${meta.note}`));
  box.children[1]?.append(link);
  return box;
}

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
        <a href="#/data">実データ</a>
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
  page.append(el('h2', '', '収録している実データ'));
  const stats = el('div', 'card-grid');
  const total = DATASETS.reduce((sum, d) => sum + d.count, 0);
  const totalCard = el('article', 'card stat-card');
  totalCard.append(el('p', 'stat-value', total.toLocaleString('ja-JP')), el('p', 'stat-label', `実データ総件数（${DATASETS.length}データセット・取得日 ${DATA_DATE}）`));
  stats.append(totalCard);
  for (const d of DATASETS) {
    const card = el('article', 'card stat-card');
    const link = el('a', 'button secondary', '一覧・検索を開く');
    link.href = `#/data/${d.id}`;
    card.append(el('p', 'stat-value', d.count.toLocaleString('ja-JP')), el('p', 'stat-label', d.title), link);
    stats.append(card);
  }
  page.append(stats);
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


interface Column { key: string; label: string; format?: (v: unknown, row: Record<string, unknown>) => string }
const DATA_COLUMNS: Record<string, Column[]> = {
  rivers: [{ key: 'name', label: '水系名' }, { key: 'bureau', label: '所管部局' }],
  lakes: [
    { key: 'name', label: '湖沼名' }, { key: 'prefecture', label: '都道府県' },
    { key: 'maxDepth', label: '最大水深(m)', format: (v) => (v == null ? '未収録' : String(v)) },
    { key: 'surfaceElevation', label: '水面標高(m)', format: (v) => (v == null ? '未収録' : String(v)) },
    { key: 'lat', label: '緯度（中心点）' }, { key: 'lon', label: '経度（中心点）' },
  ],
  osm: [
    { key: 'name', label: '名称' }, { key: 'kind', label: '種類' },
    { key: 'height', label: '高さ(m)', format: (v) => (v == null ? '未収録' : String(v)) },
    { key: 'elevation', label: '標高(m)', format: (v) => (v == null ? '未収録' : String(v)) },
    { key: 'lat', label: '緯度' }, { key: 'lon', label: '経度' },
  ],
  bathing: [
    { key: 'name', label: '水浴場名' }, { key: 'prefecture', label: '都道府県' },
    { key: 'municipality', label: '市町村', format: (v) => (v ? String(v) : '未確認') },
    { key: 'waterArea', label: '水域名', format: (v) => (v ? String(v) : '未確認') },
    { key: 'waterType', label: '水域区分' }, { key: 'judgment', label: '判定（開設前）' },
    { key: 'coliformAvg', label: 'ふん便性大腸菌群数 平均(個/100mL)' },
    { key: 'codAvg', label: 'COD 平均(mg/L)' }, { key: 'transparencyAvg', label: '透明度 平均(m)' },
  ],
  amedas: [
    { key: 'name', label: '地点名' }, { key: 'kana', label: '読み' }, { key: 'code', label: '地点番号' },
    { key: 'alt', label: '標高(m)' }, { key: 'lat', label: '緯度' }, { key: 'lon', label: '経度' },
  ],
  pref: [
    { key: 'prefecture', label: '都道府県' },
    { key: 'rate', label: '水道普及率(%)' }, { key: 'sewerRate', label: '下水道処理人口普及率(%)' },
    { key: 'population', label: '総人口(人)', format: fmtNum }, { key: 'served', label: '現在給水人口(人)', format: fmtNum },
    { key: 'upper', label: '上水道給水人口(人)', format: fmtNum }, { key: 'simple', label: '簡易水道給水人口(人)', format: fmtNum },
    { key: 'totalFacilities', label: '水道箇所数 合計', format: fmtNum },
    { key: 'upperFacilities', label: '上水道箇所数', format: fmtNum }, { key: 'simpleFacilities', label: '簡易水道箇所数', format: fmtNum },
    { key: 'dedicatedFacilities', label: '専用水道箇所数', format: fmtNum },
  ],
};
const DATA_FILTER: Record<string, { key: string; label: string }> = {
  rivers: { key: 'bureau', label: '所管部局で絞り込み' },
  lakes: { key: 'prefecture', label: '都道府県で絞り込み' },
  osm: { key: 'kind', label: '種類で絞り込み' },
  bathing: { key: 'judgment', label: '判定で絞り込み' },
  amedas: { key: 'type', label: '地点種別で絞り込み' },
  pref: { key: 'prefecture', label: '都道府県で絞り込み' },
};

function renderData(datasetId: string): void {
  const meta: DatasetMeta = DATASETS.find((d) => d.id === datasetId) ?? (DATASETS[0] as DatasetMeta);
  const page = el('section', '');
  page.append(el('h1', '', `実データ：${meta.title}`), notice());
  const tabs = el('div', 'tab-row');
  for (const d of DATASETS) {
    const tab = el('a', 'button secondary', `${d.title}（${d.count.toLocaleString('ja-JP')}件）`);
    tab.href = `#/data/${d.id}`;
    tab.setAttribute('aria-pressed', String(d.id === meta.id));
    tabs.append(tab);
  }
  page.append(tabs, datasetNote(meta));
  const toolbar = el('div', 'toolbar');
  const search = el('input', 'input');
  search.placeholder = '名称・都道府県・キーワードで検索';
  search.setAttribute('aria-label', '実データを検索');
  const filter = el('select', 'input');
  filter.setAttribute('aria-label', (DATA_FILTER[meta.id] as { key: string; label: string }).label);
  const sort = el('select', 'input');
  sort.setAttribute('aria-label', '並び替え');
  const sortOptions: Array<[string, string]> = meta.id === 'pref'
    ? [['', '都道府県順'], ['rate', '水道普及率の高い順'], ['sewerRate', '下水道普及率の高い順'], ['population', '総人口の多い順']]
    : [['', '収録順'], ['name', '名称順']];
  for (const [value, label] of sortOptions) {
    const opt = el('option', '', label); opt.value = value; sort.append(opt);
  }
  toolbar.append(search, filter, sort);
  const status = el('p', 'meta', 'データを読み込んでいます…');
  const wrap = el('div', 'data-table-wrap');
  const more = el('button', 'button secondary', 'さらに100件表示');
  more.type = 'button';
  page.append(toolbar, status, wrap, more);
  root.replaceChildren(page);

  let rows: Record<string, unknown>[] = [];
  let shown = 100;
  const draw = () => {
    const q = search.value.trim();
    const f = filter.value;
    const filterKey = (DATA_FILTER[meta.id] as { key: string; label: string }).key;
    let filtered = rows.filter((row) =>
      (!f || String(row[filterKey] ?? '') === f) &&
      (!q || Object.values(row).some((v) => String(v ?? '').includes(q))));
    if (sort.value === 'name') filtered = [...filtered].sort((a, b) => String(a.name ?? '').localeCompare(String(b.name ?? ''), 'ja'));
    else if (sort.value) filtered = [...filtered].sort((a, b) => Number(b[sort.value] ?? 0) - Number(a[sort.value] ?? 0));
    status.textContent = `該当 ${filtered.length.toLocaleString('ja-JP')}件中 ${Math.min(shown, filtered.length).toLocaleString('ja-JP')}件を表示（全${rows.length.toLocaleString('ja-JP')}件）`;
    const table = el('table', 'data-table');
    const thead = el('thead'); const headRow = el('tr');
    for (const col of (DATA_COLUMNS[meta.id] as Column[])) headRow.append(el('th', '', col.label));
    thead.append(headRow);
    const tbody = el('tbody');
    for (const row of filtered.slice(0, shown)) {
      const tr = el('tr');
      for (const col of (DATA_COLUMNS[meta.id] as Column[])) {
        tr.append(el('td', '', col.format ? col.format(row[col.key], row) : String(row[col.key] ?? '未確認')));
      }
      tbody.append(tr);
    }
    table.append(thead, tbody);
    wrap.replaceChildren(table);
    more.style.display = filtered.length > shown ? '' : 'none';
  };
  more.addEventListener('click', () => { shown += 100; draw(); });
  search.addEventListener('input', () => { shown = 100; draw(); });
  filter.addEventListener('change', () => { shown = 100; draw(); });
  sort.addEventListener('change', () => { shown = 100; draw(); });
  loadData(meta.files).then((data) => {
    rows = data;
    const values = [...new Set(rows.map((r) => String(r[(DATA_FILTER[meta.id] as { key: string; label: string }).key] ?? '')).filter(Boolean))];
    const all = el('option', '', (DATA_FILTER[meta.id] as { key: string; label: string }).label + '（すべて）'); all.value = '';
    filter.append(all);
    for (const v of values) { const opt = el('option', '', v); opt.value = v; filter.append(opt); }
    draw();
  }).catch((error: Error) => { status.textContent = `未取得：${error.message}`; more.style.display = 'none'; });
}

function renderRegions(): void {
  const page = el('section', '');
  page.append(el('h1', '', '地域別水資源情報'), notice(),
    el('p', '', 'データが取得できない地域は未収録であることを明示します。行政区域と流域・水道事業区域は別々に管理します。都道府県別の水道普及率・下水道普及率などの実データは「都道府県別 水道・下水道統計」で検索・並び替えできます。'));
  const statsLink = el('a', 'button secondary', '都道府県別 水道・下水道統計（47件）を開く');
  statsLink.href = '#/data/pref';
  page.append(statsLink);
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
    el('p', '', '国土交通省、環境省、気象庁、自治体の公開データを優先して調査します。ライセンスと取得制限を確認し、無断スクレイピングはしません。利用条件が確認できないデータは取り込まず、公式ページへのリンクに留めます（例：国土数値情報の河川・ダムデータは使用許諾条件が「非商用」のため未収録）。'));
  for (const d of DATASETS) {
    const card = el('article', 'card');
    const link = el('a', 'button secondary', '一覧・検索を開く');
    link.href = `#/data/${d.id}`;
    card.append(el('h3', '', `${d.title}（${d.count.toLocaleString('ja-JP')}件）`), datasetNote(d), link);
    page.append(card);
  }
  page.append(el('h2', '', '公式情報源リンク'), sourceCards());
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
  if (hash.startsWith('#/data')) renderData(hash.split('/')[2] ?? 'rivers');
  else if (hash.startsWith('#/rivers')) categorySearch('河川・ダム情報', '公開されている範囲の情報のみを取り扱います。', RIVERS, '河川・ダムで検索（例：ダム）');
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
