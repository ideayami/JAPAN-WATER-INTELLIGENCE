import './style.css';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');

const PREFECTURES = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];
const RIVERS = ['一級河川','二級河川','湖沼・貯水池','ダム','水位観測地点','流量観測地点','河川整備情報','洪水関連情報'];
const WATER = ['水道事業者','水道普及率','水道料金','浄水場','水道管路の老朽化統計','下水道普及率','下水処理場','下水管路の老朽化統計','上下水道の更新状況'];
const QUALITY = ['河川水質','湖沼水質','地下水質','海域水質','水質観測地点','水質環境基準','水質事故の公式発表'];
const DROUGHT = ['地域別渇水状況','ダム貯水率','降水量の推移','取水制限の公式情報','給水制限の公式情報','節水要請','過去の渇水記録'];

interface CategoryInfo { summary: string; sourceName: string; sourceUrl: string }
const CATEGORY_INFO: Record<string, CategoryInfo> = {
  '一級河川': { summary: '国土保全上・国民経済上特に重要な水系として政令指定された109水系に係る河川で、国土交通大臣が指定します（平成30年4月30日現在14,066河川）。当サイトの実データに109水系一覧を収録しています。', sourceName: '国土交通省「川と水の質問箱」', sourceUrl: 'https://www.mlit.go.jp/river/basic_info/iken/question/' },
  '二級河川': { summary: '一級水系以外の水系で公共の利害に重要な関係があるものに係る河川で、都道府県知事が指定します（平成30年4月30日現在7,081河川）。同じ水系内に一級河川と二級河川は併存しません。', sourceName: '国土交通省「川と水の質問箱」', sourceUrl: 'https://www.mlit.go.jp/river/basic_info/iken/question/' },
  '湖沼・貯水池': { summary: '国土数値情報の湖沼データ（基準年2005年9月1日時点）から556件を収録し、実データページで湖沼名・都道府県・最大水深・水面標高を検索できます。', sourceName: '国土交通省 国土数値情報 湖沼データ（W09）', sourceUrl: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-W09-v2_2.html' },
  'ダム': { summary: '名称のあるダム1,423件をOpenStreetMap投稿データとして収録しています（公式情報ではありません）。国土数値情報のダムデータは使用許諾条件が「非商用」のため取り込んでいません。貯水位などの最新情報は「川の防災情報」で確認できます。', sourceName: '国土交通省「川の防災情報」', sourceUrl: 'https://www.river.go.jp/index' },
  '水位観測地点': { summary: '国・都道府県の水位観測所の水位情報は「川の防災情報」で一元的に提供され、基準水位を超過した箇所は着色して強調表示されます。最新値は同サイトで確認してください。', sourceName: '国土交通省「川の防災情報」', sourceUrl: 'https://www.river.go.jp/index' },
  '流量観測地点': { summary: '河川の流量等の観測データは国土交通省 水文水質データベースで公開されています。当サイトは109一級水系の一覧を収録済みで、流量の時系列値は未収録です（欠損を架空数値で補完しないため）。', sourceName: '国土交通省 水文水質データベース', sourceUrl: 'https://www1.river.go.jp/md-view/contents/info-workbook/transition/doc/national109.md' },
  '河川整備情報': { summary: '現在の治水は「流域治水」が基本で、堤防整備・ダム建設再生に加え、集水域から氾濫域まで流域のあらゆる関係者が協働して水災害対策を行う考え方です。個別河川の整備計画は河川管理者の公式発表で確認してください。', sourceName: '国土交通省 北陸地方整備局「洪水基礎知識」', sourceUrl: 'https://www.hrr.mlit.go.jp/river/media/02_siryou/8.siryou5ｰ2.pdf' },
  '洪水関連情報': { summary: '指定河川洪水予報と水位到達情報、ダム放流通知は「川の防災情報」で確認できます。洪水の危険が高まった箇所は強調表示されます。緊急時は気象庁・自治体の最新公式情報を優先してください。', sourceName: '国土交通省「川の防災情報」', sourceUrl: 'https://www.river.go.jp/index' },
  '水道事業者': { summary: '令和6年度末の水道箇所数は47都道府県合計11,658箇所（上水道・簡易水道・専用水道の計、当サイト集計）です。都道府県別の内訳は実データ「都道府県別 水道・下水道統計」で確認できます。', sourceName: '国土交通省「水道の基本統計」令和6年度', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/watersupply/stf_seisakunitsuite_bunya_topics_bukyoku_kenkou_suido_database_kihon_index.html' },
  '水道普及率': { summary: '令和6年度末の全国の水道普及率は98.3％です。都道府県別では89.8％〜100.0％の幅があり、実データページで47都道府県分を検索・並び替えできます。', sourceName: '国土交通省「水道の基本統計」令和6年度', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/watersupply/stf_seisakunitsuite_bunya_topics_bukyoku_kenkou_suido_database_kihon_index.html' },
  '水道料金': { summary: '水道料金は全国一律ではなく、事業者ごとに口径・使用量・料金体系などの条件で異なります。個別の料金額は未確認です（理由：事業者ごとに公式料金表で確認する必要があり、一律の数値を掲載すると誤解を招くため）。契約中の水道事業者の公式案内で確認してください。', sourceName: '国立国会図書館「水道事業の現状と課題」（2025年）', sourceUrl: 'https://dl.ndl.go.jp/view/prepareDownload?itemId=info:ndljp/pid/14367363' },
  '浄水場': { summary: '浄水場など水道施設の詳細構造・脆弱性につながる情報は、安全性配慮のため当サイトでは公開しません。施設数などの統計は国土交通省「水道の基本統計」で公表されています。', sourceName: '国土交通省「水道の基本統計」', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/watersupply/stf_seisakunitsuite_bunya_topics_bukyoku_kenkou_suido_database_kihon_index.html' },
  '水道管路の老朽化統計': { summary: '令和3年度末の全国の水道管総延長は約74万kmで、法定耐用年数40年を経過した管路は約17万km（約22％）。10年後は約41％、20年後は約66％まで増える見込みです。', sourceName: '国土交通省「上下水道の現状」資料', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/sewerage/content/001854449.pdf' },
  '下水道普及率': { summary: '令和6年度末の下水道処理人口普及率は81.8％（処理人口1億140万人）、浄化槽等を含む汚水処理人口普及率は93.7％です。都道府県別の下水道普及率は実データページで確認できます。', sourceName: '国土交通省「令和6年度末の汚水処理人口普及状況について」', sourceUrl: 'https://www.mlit.go.jp/report/press/mizukokudo13_hh_000669.html' },
  '下水処理場': { summary: '全国の下水処理場は令和2年度末現在約2,200箇所で、このうち機械・電気設備の標準耐用年数15年を経過した施設は約2,000箇所（約91％）です。', sourceName: '国土交通省 国土技術政策総合研究所 資料', sourceUrl: 'https://www.nilim.go.jp/lab/eag/pdf/seikajyohou_r4.8.26sannomiya.pdf' },
  '下水管路の老朽化統計': { summary: '令和4年度末の全国の下水道管渠総延長は約49万kmで、標準耐用年数50年を経過した管渠は約3万km（約7％）。10年後は約19％、20年後は約40％まで増える見込みです。', sourceName: '国土交通省「上下水道の現状」資料', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/sewerage/content/001854449.pdf' },
  '上下水道の更新状況': { summary: '水道管路の更新率は直近で0.64％と低調で、単純計算では全管路の更新に約150年かかる水準です。2021〜2050年度の更新に必要な年間平均投資額は約1兆8,000億円と試算されています（推計値）。', sourceName: '国立国会図書館「水道事業の現状と課題」（2025年）', sourceUrl: 'https://dl.ndl.go.jp/view/prepareDownload?itemId=info:ndljp/pid/14367363' },
  '河川水質': { summary: '令和6年度、河川のBOD環境基準達成率は93.9％（類型指定2,619水域）、大腸菌数の環境基準適合率は60.0％（2,378地点）でした。水質測定値だけで飲用可否は判断できません。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '湖沼水質': { summary: '令和6年度、湖沼のCOD環境基準達成率は50.8％（類型指定199水域）で、河川・海域より低い水準です。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '地下水質': { summary: '令和6年度の地下水概況調査（2,721地点）の環境基準達成率は94.4％で、硝酸性窒素等の超過率が最も高く2.5％でした。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '海域水質': { summary: '令和6年度、海域のCOD環境基準達成率は78.2％（類型指定616水域）、全窒素・全燐は89.5％（152水域）でした。健康項目の超過地点は海域ではありませんでした。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '水質観測地点': { summary: '水質汚濁防止法に基づき都道府県等が公共用水域と地下水を常時監視しています。生活環境項目の類型指定水域は7,968水域（令和6年度）です。地点ごとの測定値は環境省・都道府県の公表資料で確認してください。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '水質環境基準': { summary: '人の健康の保護に関する環境基準は公共用水域27項目・地下水28項目、生活環境の保全に関する項目は13項目が定められています。令和6年度の健康項目の達成率は99.1％でした。水道水の水質基準とは別の基準です。', sourceName: '環境省「令和6年度公共用水域水質測定結果及び地下水質測定結果について」', sourceUrl: 'https://www.env.go.jp/press/press_03588.html' },
  '水質事故の公式発表': { summary: '油や有害物質の流出事故では、水質汚濁防止法第14条の2により事業者に直ちに応急措置を講じ都道府県知事へ届け出る義務があります。個別の事故情報は未確認です（理由：全国一括の公式一覧を確認できておらず、発生地の自治体の発表で確認する必要があるため）。', sourceName: '環境省「水質汚濁防止法の一部を改正する法律の施行について」', sourceUrl: 'https://www.env.go.jp/hourei/05/000133.html' },
  '地域別渇水状況': { summary: '国土交通省の渇水状況資料（12月2日14時更新時点）では、国が管理する4水系で渇水対応がとられていました。状況は変わるため、最新情報は国土交通省「渇水情報総合ポータル」で確認してください。', sourceName: '国土交通省「渇水の状況について」', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/mizsei/content/002049051.pdf' },
  'ダム貯水率': { summary: 'ダム貯水率は、貯めることができる容量に対する現在の貯水量の比率です。多目的ダムは洪水期に水位を下げるため、季節で基準容量が異なります。個別ダムの最新貯水率は「川の防災情報」で確認してください。', sourceName: '国土交通省 関東地方整備局「渇水に関する用語と基礎知識」', sourceUrl: 'https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000057.html' },
  '降水量の推移': { summary: '気象庁アメダスの観測地点1,286件を実データに収録しています。降水量の観測値そのものは未収録で、気象庁の公式ページで確認してください（実測値と推計値を区別するため当サイトでは補完しません）。', sourceName: '気象庁 防災情報', sourceUrl: 'https://www.jma.go.jp/bosai/' },
  '取水制限の公式情報': { summary: '取水制限は川からの取水量を制限する措置で、例えば取水制限10％は普段の取水量から10％減らすことを指します。実施中の制限率や対象水系は国土交通省・河川管理者の公式発表で確認してください。', sourceName: '国土交通省 関東地方整備局「渇水に関する用語と基礎知識」', sourceUrl: 'https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000057.html' },
  '給水制限の公式情報': { summary: '給水制限は水道水の給水量を制限する措置で、減圧給水と時間給水の方法があります。実施の有無や対象地域は、水道事業者・自治体の公式発表で確認してください。', sourceName: '国土交通省 関東地方整備局「渇水に関する用語と基礎知識」', sourceUrl: 'https://www.ktr.mlit.go.jp/river/bousai/river_bousai00000057.html' },
  '節水要請': { summary: '渇水対応中の水系では、取水制限とあわせて節水の呼びかけが行われることがあります（国土交通省の渇水状況資料に佐波川・吉野川水系などでの節水呼びかけが記載）。要請の有無は自治体・水道事業者の公式案内で確認してください。', sourceName: '国土交通省「渇水の状況について」', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/mizsei/content/002049051.pdf' },
  '過去の渇水記録': { summary: '過去の渇水資料は国土交通省「渇水情報総合ポータル」に掲載されています。当サイトへの過去記録の収録は未実施です（理由：公式資料の利用条件と形式を確認したうえで段階的に取り込むため）。', sourceName: '国土交通省「渇水の状況について」', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/mizsei/content/002049051.pdf' },
};

const SOURCES = [
  { name: '国土交通省', url: 'https://www.mlit.go.jp/', note: '河川・ダム・水資源の公式情報' },
  { name: '環境省', url: 'https://www.env.go.jp/', note: '水質・水環境の公式情報' },
  { name: '気象庁 防災情報', url: 'https://www.jma.go.jp/bosai/', note: '降水・洪水関連の公式情報' },
  { name: 'e-Stat', url: 'https://www.e-stat.go.jp/', note: '水道・下水道統計' },
];


const DATA_DATE = '2026-12-20';
interface DatasetMeta { id: string; title: string; count: number; files: string[]; source: string; sourceUrl: string; period: string; license: string; note: string; fetched?: string }
const DATASETS: DatasetMeta[] = [
  { id: 'rivers', title: '一級水系一覧', count: 109, files: ['data/rivers109.json'], source: '国土交通省 水文水質データベース「全国109の一級水系」', sourceUrl: 'https://www1.river.go.jp/md-view/contents/info-workbook/transition/doc/national109.md', period: '掲載時点（取得日時点）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '所管部局別の一覧を表形式に加工して作成。' },
  { id: 'lakes', title: '湖沼・貯水池（国土数値情報）', count: 556, files: ['data/lakes.json'], source: '国土交通省 国土数値情報ダウンロードサイト 湖沼データ（W09）', sourceUrl: 'https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-W09-v2_2.html', period: 'データ基準年 2005年（平成17年）9月1日時点', license: '使用許諾条件「商用可」（出典表示）', note: '湖沼名・行政区域コード・最大水深・水面標高を抽出し、座標は範囲の中心点に加工。最大水深等が空欄のものは未収録として表示。' },
  { id: 'osm', title: 'ダム・滝・湧水（OpenStreetMap）', count: 3359, files: ['data/osm-water-1.json','data/osm-water-2.json','data/osm-water-3.json','data/osm-water-4.json'], source: 'OpenStreetMap contributors（Overpass APIで取得）', sourceUrl: 'https://www.openstreetmap.org/copyright', period: 'OSMデータ 2026-12-20時点', license: 'ODbL 1.0（© OpenStreetMap contributors と出典表示）', note: '名称のあるダム1,423件・滝1,226件・湧水710件。日本国外とみられるもの・重複を除外して加工。位置・名称は投稿データのため公式情報ではない。' },
  { id: 'bathing', title: '水浴場水質調査結果', count: 731, files: ['data/bathing-1.json','data/bathing-2.json','data/bathing-3.json'], source: '環境省「令和8年度 水浴場（開設前）水質調査結果」', sourceUrl: 'https://www.env.go.jp/water/suiyoku_cho/index.html', period: '調査実施 2026年4月上旬〜6月上旬（開設前）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '冊子PDFの第2表を抽出して加工。判定件数（AA478・A112・B136・C5）は公式集計と一致を確認。市町村名が抽出できなかった65件は未確認と表示。開設前の調査であり現在の水質・遊泳可否を示すものではない。' },
  { id: 'amedas', title: 'アメダス観測地点', count: 1286, files: ['data/amedas-1.json','data/amedas-2.json','data/amedas-3.json'], source: '気象庁ホームページ（アメダス地点表）', sourceUrl: 'https://www.jma.go.jp/bosai/amedas/', period: '取得日時点の地点表', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '地点名・読み・地点番号・緯度経度・標高を抽出して加工。降水量等の観測値そのものは未収録。' },
  { id: 'pref', title: '都道府県別 水道・下水道統計', count: 47, files: ['data/pref-stats.json'], source: '国土交通省「水道の基本統計」令和6年度／「令和6年度末の汚水処理人口普及状況」資料2-1', sourceUrl: 'https://www.mlit.go.jp/mizukokudo/watersupply/stf_seisakunitsuite_bunya_topics_bukyoku_kenkou_suido_database_kihon_index.html', period: '令和6年度末（2025年3月31日現在）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '都道府県別の総人口・現在給水人口・水道普及率・水道の種類別箇所数・下水道処理人口普及率を抽出して加工。' },
  { id: 'stats', title: '水道・下水道の長期統計（統計ダッシュボード）', count: 10805, files: ['data/stats-1.json','data/stats-2.json','data/stats-3.json','data/stats-4.json','data/stats-5.json','data/stats-6.json','data/stats-7.json','data/stats-8.json','data/stats-9.json','data/stats-10.json','data/stats-11.json','data/stats-12.json'], source: '総務省統計局 統計ダッシュボード（社会・人口統計体系）分野「水」13指標', sourceUrl: 'https://dashboard.e-stat.go.jp/', period: '2000年〜2024年（指標により開始年・最新年が異なる）', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '全国＋47都道府県の年次実測・公表値を表形式に加工。2000年以降を収録し、欠損（データが得られない年・地域）は収録せず架空数値で補完していない。推計・予測値は含まない。' },
  { id: 'meisui', title: '名水百選・平成の名水百選', count: 200, files: ['data/meisui.json'], source: '環境省 水環境総合情報サイト「名水百選」「平成の名水百選」名水一覧', sourceUrl: 'https://water-pub.env.go.jp/water-pub/mizu-site/meisui/list/index.html', period: '名水百選 1985年（昭和60年）選定100件／平成の名水百選 2008年（平成20年）選定100件', license: '公共データ利用規約（第1.0版）PDL1.0（出典表示）', note: '名称・都道府県・市町村を一覧から抽出して加工。選定は飲用に適することを保証するものではない（環境省明記）。飲用する場合は所在自治体に確認すること。' },
  { id: 'catalog', title: '水関連オープンデータ目録（e-Gov）', count: 227, fetched: '2026-12-21', files: ['data/catalog.json'], source: 'デジタル庁 e-Govデータポータル（data.go.jp）メタデータAPI', sourceUrl: 'https://data.e-gov.go.jp/data/api_guide', period: '取得日時点（更新日の新しい順に抽出）', license: 'メタデータはPDL1.0。本体データの利用条件はデータセットごとに個別確認が必要', note: '2026-12-21に再取得し、タイトルに水道・河川・水質・ダム・下水道・水資源・湖沼・地下水・温泉・洪水などを含む227件へ拡充（前回80件）。メタデータのみ収録し本体は収録せず、各URL先で利用条件を確認すること。' },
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
  box.append(el('p', 'meta', `収録件数：${meta.count.toLocaleString('ja-JP')}件／取得日：${meta.fetched ?? DATA_DATE}／対象期間・基準時点：${meta.period}`),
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
        <a href="#/charts">グラフ・マップ</a>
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
    card.append(el('h3', '', source.name), el('p', '', source.note), el('p', 'meta', `確認日：${DATA_DATE}／確認状態：公式情報で確認（公式ページへのリンク）`), link);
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
    ['グラフ・マップ', '全国水マップ・長期統計グラフ（2地域比較）・都道府県比較・名水ランキング', '#/charts'],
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
      const info = CATEGORY_INFO[item];
      if (info) {
        const link = el('a', '', info.sourceName);
        link.href = info.sourceUrl; link.target = '_blank'; link.rel = 'noopener noreferrer';
        const meta = el('p', 'meta', '出典：');
        meta.append(link, document.createTextNode(`／確認日：${DATA_DATE}／確認状態：公式情報で確認`));
        card.append(el('h3', '', item), el('p', '', info.summary), meta);
      } else {
        card.append(el('h3', '', item), el('p', '', '未確認（理由：公式情報で確認できていないため掲載していません）'));
      }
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
  stats: [
    { key: 'name', label: '指標名' }, { key: 'prefecture', label: '地域' },
    { key: 'year', label: '年' }, { key: 'value', label: '値（実測・公表値）', format: fmtNum }, { key: 'unit', label: '単位' },
  ],
  meisui: [
    { key: 'name', label: '名水名' }, { key: 'prefecture', label: '都道府県' },
    { key: 'municipality', label: '市町村' }, { key: 'kind', label: '選定区分' }, { key: 'year', label: '選定年' },
  ],
  catalog: [
    { key: 'name', label: 'データセット名' }, { key: 'organization', label: '提供機関' },
    { key: 'kind', label: '分野' }, { key: 'updated', label: 'メタデータ更新日' }, { key: 'url', label: 'URL' },
  ],
};
const DATA_FILTER: Record<string, { key: string; label: string }> = {
  rivers: { key: 'bureau', label: '所管部局で絞り込み' },
  lakes: { key: 'prefecture', label: '都道府県で絞り込み' },
  osm: { key: 'kind', label: '種類で絞り込み' },
  bathing: { key: 'judgment', label: '判定で絞り込み' },
  amedas: { key: 'type', label: '地点種別で絞り込み' },
  pref: { key: 'prefecture', label: '都道府県で絞り込み' },
  stats: { key: 'name', label: '指標で絞り込み' },
  meisui: { key: 'kind', label: '選定区分で絞り込み' },
  catalog: { key: 'kind', label: '分野で絞り込み' },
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
  const csvButton = el('button', 'button secondary', '絞り込み結果をCSVで保存');
  csvButton.type = 'button';
  toolbar.append(search, filter, sort, csvButton);
  const status = el('p', 'meta', 'データを読み込んでいます…');
  const wrap = el('div', 'data-table-wrap');
  const more = el('button', 'button secondary', 'さらに100件表示');
  more.type = 'button';
  page.append(toolbar, status, wrap, more);
  root.replaceChildren(page);

  let rows: Record<string, unknown>[] = [];
  let shown = 100;
  let lastFiltered: Record<string, unknown>[] = [];
  csvButton.addEventListener('click', () => {
    const cols = DATA_COLUMNS[meta.id] as Column[];
    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const lines = [cols.map((c) => esc(c.label)).join(',')];
    for (const row of lastFiltered) {
      lines.push(cols.map((c) => esc(c.format ? c.format(row[c.key], row) : String(row[c.key] ?? '未確認'))).join(','));
    }
    lines.push(esc(`出典：${meta.source}／取得日：${meta.fetched ?? DATA_DATE}／利用条件：${meta.license}`));
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `japan-water-${meta.id}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  const draw = () => {
    const q = search.value.trim();
    const f = filter.value;
    const filterKey = (DATA_FILTER[meta.id] as { key: string; label: string }).key;
    let filtered = rows.filter((row) =>
      (!f || String(row[filterKey] ?? '') === f) &&
      (!q || Object.values(row).some((v) => String(v ?? '').includes(q))));
    if (sort.value === 'name') filtered = [...filtered].sort((a, b) => String(a.name ?? '').localeCompare(String(b.name ?? ''), 'ja'));
    else if (sort.value) filtered = [...filtered].sort((a, b) => Number(b[sort.value] ?? 0) - Number(a[sort.value] ?? 0));
    lastFiltered = filtered;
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

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

function renderCharts(): void {
  const page = el('section', '');
  page.append(el('h1', '', 'グラフ・マップ'), notice(),
    el('p', '', '収録済みの実データだけを使って描画します。欠損年は線をつながず、架空数値で補完しません。推計・予測は含みません。'));

  // 1) 全国水マップ（緯度経度のある収録データの散布図）
  page.append(el('h2', '', '全国水マップ（収録地点の分布）'));
  const mapMeta: Record<string, { label: string; files: string[]; note: string }> = {
    lakes: { label: '湖沼・貯水池（556件・国土数値情報、座標は範囲の中心点）', files: ['data/lakes.json'], note: '出典：国土交通省 国土数値情報 湖沼データ（W09）、データ基準年2005年。使用許諾条件「商用可」。' },
    osm: { label: 'ダム・滝・湧水（3,359件・OpenStreetMap投稿データ）', files: ['data/osm-water-1.json', 'data/osm-water-2.json', 'data/osm-water-3.json', 'data/osm-water-4.json'], note: '出典：© OpenStreetMap contributors（ODbL 1.0）。投稿データのため公式情報ではなく、位置・名称の正確性は保証されません。' },
    amedas: { label: 'アメダス観測地点（1,286件・気象庁）', files: ['data/amedas-1.json', 'data/amedas-2.json', 'data/amedas-3.json'], note: '出典：気象庁ホームページ（アメダス地点表）、PDL1.0。観測値そのものは未収録です。' },
  };
  const mapSelect = el('select', 'input');
  mapSelect.setAttribute('aria-label', 'マップに表示するデータ');
  for (const [id, m] of Object.entries(mapMeta)) { const o = el('option', '', m.label); o.value = id; mapSelect.append(o); }
  const mapStatus = el('p', 'meta', 'データを読み込んでいます…');
  const mapWrap = el('div', 'card chart-card');
  const mapNote = el('p', 'meta', '');
  page.append(mapSelect, mapStatus, mapWrap, mapNote,
    el('p', 'meta', '緯度経度をそのまま平面に置いた概略図です（地図タイルは使用していません）。距離・面積の測定や航行、防災判断には使えません。緊急時は気象庁・自治体の公式情報を優先してください。'));
  const drawMap = () => {
    const meta = mapMeta[mapSelect.value] as { label: string; files: string[]; note: string };
    mapNote.textContent = `${meta.note}／取得日：${DATA_DATE}`;
    mapStatus.textContent = 'データを読み込んでいます…';
    loadData(meta.files).then((rows) => {
      const W = 720; const H = 640; const lonMin = 122; const lonMax = 146.5; const latMin = 23.5; const latMax = 46;
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': meta.label });
      svg.append(svgEl('rect', { x: '0', y: '0', width: String(W), height: String(H), class: 'chart-bg' }));
      let plotted = 0; let excluded = 0;
      for (const row of rows) {
        const lat = Number(row.lat); const lon = Number(row.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lon) || lon < lonMin || lon > lonMax || lat < latMin || lat > latMax) { excluded += 1; continue; }
        const cx = ((lon - lonMin) / (lonMax - lonMin)) * W;
        const cy = H - ((lat - latMin) / (latMax - latMin)) * H;
        const circle = svgEl('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: '2.2', class: 'map-point' });
        const title = svgEl('title', {});
        title.textContent = `${String(row.name ?? '名称未確認')}${row.kind ? `（${String(row.kind)}）` : ''} 緯度${lat} 経度${lon}`;
        circle.append(title);
        svg.append(circle);
        plotted += 1;
      }
      mapWrap.replaceChildren(svg);
      mapStatus.textContent = `表示 ${plotted.toLocaleString('ja-JP')}件（全${rows.length.toLocaleString('ja-JP')}件）${excluded ? `／表示範囲外のため未表示 ${excluded}件（例：南鳥島など遠方離島）` : ''}。点にカーソルを合わせると名称が出ます。`;
    }).catch((error: Error) => { mapStatus.textContent = `未取得：${error.message}`; });
  };
  mapSelect.addEventListener('change', drawMap);
  drawMap();

  // 2) 長期統計グラフ（統計ダッシュボード13指標）
  page.append(el('h2', '', '水道・下水道の長期統計グラフ'));
  const indSelect = el('select', 'input'); indSelect.setAttribute('aria-label', '指標を選択');
  const regionSelect = el('select', 'input'); regionSelect.setAttribute('aria-label', '地域を選択');
  const compareSelect = el('select', 'input'); compareSelect.setAttribute('aria-label', '比較する地域を選択');
  const noCompare = el('option', '', '比較なし'); noCompare.value = ''; compareSelect.append(noCompare);
  const lineToolbar = el('div', 'toolbar'); lineToolbar.append(indSelect, regionSelect, compareSelect);
  const lineStatus = el('p', 'meta', 'データを読み込んでいます…');
  const lineWrap = el('div', 'card chart-card');
  page.append(lineToolbar, lineStatus, lineWrap,
    el('p', 'meta', `出典：総務省統計局 統計ダッシュボード（社会・人口統計体系）分野「水」13指標、PDL1.0／取得日：${DATA_DATE}。年次実測・公表値のみで、推計・予測は含みません。欠損年は線を切って表示します。`));
  let statsRows: Record<string, unknown>[] = [];
  const drawLine = () => {
    const seriesOf = (region: string) => statsRows
      .filter((r) => String(r.name) === indSelect.value && String(r.prefecture) === region)
      .map((r) => ({ year: Number(r.year), value: Number(r.value), unit: String(r.unit ?? '') }))
      .filter((d) => Number.isFinite(d.year) && Number.isFinite(d.value))
      .sort((a, b) => a.year - b.year);
    const series = seriesOf(regionSelect.value);
    const compare = compareSelect.value && compareSelect.value !== regionSelect.value ? seriesOf(compareSelect.value) : [];
    if (!series.length) { lineStatus.textContent = '該当するデータが未収録です。'; lineWrap.replaceChildren(); return; }
    const first = series[0] as { year: number; value: number; unit: string };
    const last = series[series.length - 1] as { year: number; value: number; unit: string };
    const years = new Set(series.map((d) => d.year));
    const missing: number[] = [];
    for (let y = first.year; y <= last.year; y += 1) if (!years.has(y)) missing.push(y);
    const diff = last.value - first.value;
    let statusText = `${regionSelect.value}「${indSelect.value}」：${first.year}年 ${fmtNum(first.value)}${first.unit} → ${last.year}年 ${fmtNum(last.value)}${last.unit}（差 ${diff >= 0 ? '+' : ''}${fmtNum(Math.round(diff * 10) / 10)}${last.unit}、収録 ${series.length}年分${missing.length ? `、欠損年：${missing.join('・')}` : '、欠損年なし'}）`;
    if (compare.length) {
      const cFirst = compare[0] as { year: number; value: number; unit: string };
      const cLast = compare[compare.length - 1] as { year: number; value: number; unit: string };
      statusText += `／比較（橙）：${compareSelect.value} ${cFirst.year}年 ${fmtNum(cFirst.value)}${cFirst.unit} → ${cLast.year}年 ${fmtNum(cLast.value)}${cLast.unit}（収録 ${compare.length}年分）`;
    } else if (compareSelect.value) {
      statusText += `／比較地域「${compareSelect.value}」は未収録または同じ地域のため重ね描きしていません`;
    }
    lineStatus.textContent = statusText;
    const all = [...series, ...compare];
    const minYear = Math.min(...all.map((d) => d.year)); const maxYear = Math.max(...all.map((d) => d.year));
    const W = 720; const H = 320; const padL = 90; const padR = 20; const padT = 20; const padB = 40;
    const minV = Math.min(...all.map((d) => d.value)); const maxV = Math.max(...all.map((d) => d.value));
    const spanV = maxV - minV || 1; const spanY = Math.max(maxYear - minYear, 1);
    const x = (year: number) => padL + ((year - minYear) / spanY) * (W - padL - padR);
    const y = (value: number) => padT + (1 - (value - minV) / spanV) * (H - padT - padB);
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart-svg', role: 'img', 'aria-label': `${regionSelect.value}${compare.length ? `と${compareSelect.value}` : ''} ${indSelect.value} の推移` });
    svg.append(svgEl('rect', { x: '0', y: '0', width: String(W), height: String(H), class: 'chart-bg' }));
    const axis = (tx: number, ty: number, text: string, anchor: string) => {
      const t = svgEl('text', { x: String(tx), y: String(ty), class: 'chart-axis', 'text-anchor': anchor });
      t.textContent = text; svg.append(t);
    };
    axis(padL - 8, y(maxV) + 4, `${fmtNum(maxV)}${last.unit}`, 'end');
    axis(padL - 8, y(minV) + 4, `${fmtNum(minV)}${last.unit}`, 'end');
    axis(x(minYear), H - 12, `${minYear}年`, 'middle');
    if (maxYear !== minYear) axis(x(maxYear), H - 12, `${maxYear}年`, 'middle');
    const drawSeries = (data: Array<{ year: number; value: number; unit: string }>, region: string, lineClass: string, pointClass: string) => {
      let segment: Array<{ year: number; value: number }> = [];
      const flush = () => {
        if (segment.length > 1) {
          svg.append(svgEl('polyline', { points: segment.map((d) => `${x(d.year).toFixed(1)},${y(d.value).toFixed(1)}`).join(' '), class: lineClass }));
        }
        segment = [];
      };
      for (const d of data) {
        const prev = segment[segment.length - 1];
        if (prev && d.year !== prev.year + 1) flush();
        segment.push(d);
      }
      flush();
      for (const d of data) {
        const circle = svgEl('circle', { cx: x(d.year).toFixed(1), cy: y(d.value).toFixed(1), r: '3', class: pointClass });
        const title = svgEl('title', {});
        title.textContent = `${region} ${d.year}年 ${fmtNum(d.value)}${d.unit}（実測・公表値）`;
        circle.append(title);
        svg.append(circle);
      }
    };
    drawSeries(series, regionSelect.value, 'chart-line', 'chart-point');
    if (compare.length) drawSeries(compare, compareSelect.value, 'chart-line-compare', 'chart-point-compare');
    lineWrap.replaceChildren(svg);
  };
  indSelect.addEventListener('change', drawLine);
  regionSelect.addEventListener('change', drawLine);
  compareSelect.addEventListener('change', drawLine);
  const statsMeta = DATASETS.find((d) => d.id === 'stats') as DatasetMeta;
  loadData(statsMeta.files).then((rows) => {
    statsRows = rows;
    for (const name of [...new Set(rows.map((r) => String(r.name)))]) { const o = el('option', '', name); o.value = name; indSelect.append(o); }
    const regions = [...new Set(rows.map((r) => String(r.prefecture)))].sort((a, b) => (a === '全国' ? -1 : b === '全国' ? 1 : PREFECTURES.indexOf(a) - PREFECTURES.indexOf(b)));
    for (const name of regions) { const o = el('option', '', name); o.value = name; regionSelect.append(o); const c = el('option', '', `比較：${name}`); c.value = name; compareSelect.append(c); }
    indSelect.value = '上水道給水人口比率（2012－）';
    regionSelect.value = '全国';
    drawLine();
  }).catch((error: Error) => { lineStatus.textContent = `未取得：${error.message}`; });

  // 3) 都道府県比較（普及率）
  page.append(el('h2', '', '都道府県別 普及率の比較（令和6年度末）'));
  const metricSelect = el('select', 'input');
  metricSelect.setAttribute('aria-label', '比較する指標');
  for (const [value, label] of [['rate', '水道普及率（高い順）'], ['sewerRate', '下水道処理人口普及率（高い順）'], ['gap', '水道普及率と下水道普及率の差（大きい順）']] as Array<[string, string]>) {
    const o = el('option', '', label); o.value = value; metricSelect.append(o);
  }
  const barStatus = el('p', 'meta', 'データを読み込んでいます…');
  const barWrap = el('div', 'card');
  page.append(metricSelect, barStatus, barWrap,
    el('p', 'meta', `出典：国土交通省「水道の基本統計」令和6年度／「令和6年度末の汚水処理人口普及状況」、PDL1.0／取得日：${DATA_DATE}。水道料金の比較は事業者ごとの公式料金表の確認が必要なため未収録です（未確認）。`));
  let prefRows: Record<string, unknown>[] = [];
  const drawBars = () => {
    const valueOf = (r: Record<string, unknown>) => metricSelect.value === 'gap'
      ? Math.round((Number(r.rate) - Number(r.sewerRate)) * 10) / 10
      : Number(r[metricSelect.value]);
    const sorted = [...prefRows].sort((a, b) => valueOf(b) - valueOf(a));
    const max = Math.max(...sorted.map(valueOf), 1);
    barWrap.replaceChildren();
    for (const row of sorted) {
      const v = valueOf(row);
      const line = el('div', 'bar-row');
      const barOuter = el('div', 'bar-outer');
      const barInner = el('div', 'bar-inner');
      barInner.style.width = `${Math.max((v / max) * 100, 0)}%`;
      barOuter.append(barInner);
      line.append(el('span', 'bar-label', String(row.prefecture)), barOuter,
        el('span', 'bar-value', metricSelect.value === 'gap' ? `${v}ポイント` : `${v}％`));
      barWrap.append(line);
    }
    const top = sorted[0]; const bottom = sorted[sorted.length - 1];
    if (top && bottom) {
      barStatus.textContent = `47都道府県を表示。最高：${String(top.prefecture)} ${valueOf(top)}${metricSelect.value === 'gap' ? 'ポイント' : '％'}／最低：${String(bottom.prefecture)} ${valueOf(bottom)}${metricSelect.value === 'gap' ? 'ポイント' : '％'}（令和6年度末の公表値）`;
    }
  };
  metricSelect.addEventListener('change', drawBars);
  loadData(['data/pref-stats.json']).then((rows) => { prefRows = rows; drawBars(); })
    .catch((error: Error) => { barStatus.textContent = `未取得：${error.message}`; });

  // 4) 水浴場水質判定の内訳（開設前調査の集計）
  page.append(el('h2', '', '水浴場水質判定の内訳（令和8年度・開設前調査）'));
  const bathingStatus = el('p', 'meta', 'データを読み込んでいます…');
  const bathingWrap = el('div', 'card');
  page.append(bathingStatus, bathingWrap,
    el('p', 'meta', `出典：環境省「令和8年度 水浴場（開設前）水質調査結果」、PDL1.0／取得日：${DATA_DATE}。開設前（2026年4月上旬〜6月上旬）の調査判定であり、現在の水質や遊泳可否を示すものではありません。判定の詳細は実データ「水浴場水質調査結果」で確認できます。`));
  loadData(['data/bathing-1.json', 'data/bathing-2.json', 'data/bathing-3.json']).then((rows) => {
    const order = ['水質AA', '水質A', '水質B', '水質C'];
    const counts = new Map<string, number>();
    const types = new Map<string, number>();
    for (const row of rows) {
      counts.set(String(row.judgment), (counts.get(String(row.judgment)) ?? 0) + 1);
      types.set(String(row.waterType), (types.get(String(row.waterType)) ?? 0) + 1);
    }
    const max = Math.max(...order.map((j) => counts.get(j) ?? 0), 1);
    bathingWrap.replaceChildren();
    for (const judgment of order) {
      const count = counts.get(judgment) ?? 0;
      const line = el('div', 'bar-row');
      const barOuter = el('div', 'bar-outer');
      const barInner = el('div', 'bar-inner');
      barInner.style.width = `${(count / max) * 100}%`;
      barOuter.append(barInner);
      const share = rows.length ? Math.round((count / rows.length) * 1000) / 10 : 0;
      line.append(el('span', 'bar-label', judgment), barOuter, el('span', 'bar-value', `${count.toLocaleString('ja-JP')}件（${share}％）`));
      bathingWrap.append(line);
    }
    const typeText = [...types.entries()].sort((a, b) => b[1] - a[1]).map(([t, c]) => `${t} ${c.toLocaleString('ja-JP')}件`).join('／');
    bathingStatus.textContent = `全${rows.length.toLocaleString('ja-JP')}件の判定内訳（水域区分：${typeText}）。判定件数は環境省の公式集計と一致を確認済みです。`;
  }).catch((error: Error) => { bathingStatus.textContent = `未取得：${error.message}`; });

  // 5) 湖沼の最大水深・水面標高ランキング（収録値のあるものだけ）
  page.append(el('h2', '', '湖沼の最大水深・水面標高ランキング'));
  const lakeStatus = el('p', 'meta', 'データを読み込んでいます…');
  const lakeWrap = el('div', 'data-table-wrap');
  page.append(lakeStatus, lakeWrap,
    el('p', 'meta', `出典：国土交通省 国土数値情報 湖沼データ（W09）、データ基準年2005年、使用許諾条件「商用可」／取得日：${DATA_DATE}。最大水深が未収録または0の湖沼は順位付けから除外し、欠損を架空数値で補完していません。`));
  loadData(['data/lakes.json']).then((rows) => {
    const num = (v: unknown) => { const n = Number(v); return v == null || !Number.isFinite(n) ? null : n; };
    const byDepth = rows.map((r) => ({ row: r, value: num(r.maxDepth) })).filter((d) => d.value != null && d.value > 0)
      .sort((a, b) => (b.value as number) - (a.value as number)).slice(0, 10);
    const byElev = rows.map((r) => ({ row: r, value: num(r.surfaceElevation) })).filter((d) => d.value != null)
      .sort((a, b) => (b.value as number) - (a.value as number)).slice(0, 10);
    const depthValid = rows.filter((r) => { const v = num(r.maxDepth); return v != null && v > 0; }).length;
    const elevValid = rows.filter((r) => num(r.surfaceElevation) != null).length;
    lakeStatus.textContent = `全${rows.length.toLocaleString('ja-JP')}件中、最大水深の収録値（0を除く）があるのは${depthValid.toLocaleString('ja-JP')}件、水面標高の収録値があるのは${elevValid.toLocaleString('ja-JP')}件です。各上位10件を表示します。`;
    const table = el('table', 'data-table');
    const thead = el('thead'); const headRow = el('tr');
    for (const label of ['順位', '最大水深の湖沼', '都道府県', '最大水深(m)', '水面標高の湖沼', '都道府県', '水面標高(m)']) headRow.append(el('th', '', label));
    thead.append(headRow);
    const tbody = el('tbody');
    for (let i = 0; i < 10; i += 1) {
      const d = byDepth[i]; const e = byElev[i];
      const tr = el('tr');
      tr.append(el('td', '', String(i + 1)),
        el('td', '', d ? String(d.row.name) : '未収録'), el('td', '', d ? String(d.row.prefecture) : '未収録'), el('td', '', d ? String(d.value) : '未収録'),
        el('td', '', e ? String(e.row.name) : '未収録'), el('td', '', e ? String(e.row.prefecture) : '未収録'), el('td', '', e ? String(e.value) : '未収録'));
      tbody.append(tr);
    }
    table.append(thead, tbody);
    lakeWrap.replaceChildren(table);
  }).catch((error: Error) => { lakeStatus.textContent = `未取得：${error.message}`; });

  // 6) ダム・滝・湧水の種類別内訳と高さランキング（OSM投稿データ）
  page.append(el('h2', '', 'ダム・滝・湧水の種類別内訳と高さランキング'));
  const osmStatus = el('p', 'meta', 'データを読み込んでいます…');
  const osmWrap = el('div', 'card');
  const osmTableWrap = el('div', 'data-table-wrap');
  page.append(osmStatus, osmWrap, osmTableWrap,
    el('p', 'meta', `出典：© OpenStreetMap contributors（ODbL 1.0）／取得日：${DATA_DATE}。投稿データのため公式情報ではなく、高さは収録値のあるものだけを順位付けし、未収録・数値でないものは除外しています。ダムの貯水率・放流などの最新情報は国土交通省「川の防災情報」で確認してください。`));
  loadData(['data/osm-water-1.json', 'data/osm-water-2.json', 'data/osm-water-3.json', 'data/osm-water-4.json']).then((rows) => {
    const kinds = new Map<string, number>();
    for (const row of rows) kinds.set(String(row.kind), (kinds.get(String(row.kind)) ?? 0) + 1);
    const maxKind = Math.max(...kinds.values(), 1);
    osmWrap.replaceChildren();
    for (const [kind, count] of [...kinds.entries()].sort((a, b) => b[1] - a[1])) {
      const line = el('div', 'bar-row');
      const barOuter = el('div', 'bar-outer');
      const barInner = el('div', 'bar-inner');
      barInner.style.width = `${(count / maxKind) * 100}%`;
      barOuter.append(barInner);
      const share = rows.length ? Math.round((count / rows.length) * 1000) / 10 : 0;
      line.append(el('span', 'bar-label', kind), barOuter, el('span', 'bar-value', `${count.toLocaleString('ja-JP')}件（${share}％）`));
      osmWrap.append(line);
    }
    const withHeight = rows.map((r) => ({ row: r, value: Number(r.height) }))
      .filter((d) => d.row.height != null && Number.isFinite(d.value) && d.value > 0)
      .sort((a, b) => b.value - a.value);
    osmStatus.textContent = `全${rows.length.toLocaleString('ja-JP')}件の種類別内訳です。高さの収録値があるのは${withHeight.length.toLocaleString('ja-JP')}件で、その上位10件を表示します（投稿データの収録値であり公式の堤高とは限りません）。`;
    const table = el('table', 'data-table');
    const thead = el('thead'); const headRow = el('tr');
    for (const label of ['順位', '名称', '種類', '高さ(m・収録値)', '緯度', '経度']) headRow.append(el('th', '', label));
    thead.append(headRow);
    const tbody = el('tbody');
    withHeight.slice(0, 10).forEach((d, idx) => {
      const tr = el('tr');
      tr.append(el('td', '', String(idx + 1)), el('td', '', String(d.row.name)), el('td', '', String(d.row.kind)),
        el('td', '', String(d.value)), el('td', '', String(d.row.lat)), el('td', '', String(d.row.lon)));
      tbody.append(tr);
    });
    table.append(thead, tbody);
    osmTableWrap.replaceChildren(table);
  }).catch((error: Error) => { osmStatus.textContent = `未取得：${error.message}`; });

  // 7) 名水百選・平成の名水百選の都道府県別件数
  page.append(el('h2', '', '名水百選・平成の名水百選の都道府県別件数'));
  const meisuiStatus = el('p', 'meta', 'データを読み込んでいます…');
  const meisuiWrap = el('div', 'card');
  page.append(meisuiStatus, meisuiWrap,
    el('p', 'meta', `出典：環境省 水環境総合情報サイト「名水百選」「平成の名水百選」名水一覧、PDL1.0／取得日：${DATA_DATE}。選定は飲用に適することを保証するものではありません（環境省明記）。飲用する場合は所在自治体に確認してください。`));
  loadData(['data/meisui.json']).then((rows) => {
    const byPref = new Map<string, number>();
    const byKind = new Map<string, number>();
    for (const row of rows) {
      byPref.set(String(row.prefecture), (byPref.get(String(row.prefecture)) ?? 0) + 1);
      byKind.set(String(row.kind), (byKind.get(String(row.kind)) ?? 0) + 1);
    }
    const ranked = [...byPref.entries()].sort((a, b) => b[1] - a[1] || PREFECTURES.indexOf(a[0]) - PREFECTURES.indexOf(b[0]));
    const max = Math.max(...ranked.map(([, c]) => c), 1);
    meisuiWrap.replaceChildren();
    for (const [pref, count] of ranked.slice(0, 15)) {
      const line = el('div', 'bar-row');
      const barOuter = el('div', 'bar-outer');
      const barInner = el('div', 'bar-inner');
      barInner.style.width = `${(count / max) * 100}%`;
      barOuter.append(barInner);
      line.append(el('span', 'bar-label', pref), barOuter, el('span', 'bar-value', `${count}件`));
      meisuiWrap.append(line);
    }
    const kindText = [...byKind.entries()].map(([k, c]) => `${k} ${c}件`).join('／');
    const zero = PREFECTURES.filter((pref) => !byPref.has(pref));
    meisuiStatus.textContent = `全${rows.length.toLocaleString('ja-JP')}件（${kindText}）のうち、件数の多い上位15都道府県を表示します。収録が確認できるのは${byPref.size}都道府県で、未収録は${zero.length ? zero.join('・') : 'なし'}です。`;
  }).catch((error: Error) => { meisuiStatus.textContent = `未取得：${error.message}`; });

  root.replaceChildren(page);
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
  const sort = el('select', 'input');
  sort.setAttribute('aria-label', '地域の並び替え');
  for (const [value, label] of [['', '都道府県順'], ['rate', '水道普及率の高い順'], ['sewerRate', '下水道普及率の高い順'], ['gap', '普及率の差が大きい順']] as Array<[string, string]>) {
    const opt = el('option', '', label); opt.value = value; sort.append(opt);
  }
  const list = el('div', 'card-grid');
  let stats = new Map<string, Record<string, unknown>>();
  let counts = new Map<string, { lakes: number; meisui: number; bathing: number }>();
  const draw = () => {
    list.replaceChildren();
    const prefs = PREFECTURES.filter((p) => p.includes(search.value.trim()));
    if (sort.value) {
      const valueOf = (pref: string) => {
        const row = stats.get(pref);
        if (!row) return -1;
        return sort.value === 'gap' ? Number(row.rate) - Number(row.sewerRate) : Number(row[sort.value]);
      };
      prefs.sort((a, b) => valueOf(b) - valueOf(a));
    }
    for (const pref of prefs) {
      const card = el('article', 'card');
      const row = stats.get(pref);
      if (row) {
        const c = counts.get(pref);
        card.append(el('h3', '', pref),
          el('p', '', `水道普及率：${String(row.rate)}％／下水道処理人口普及率：${String(row.sewerRate)}％／水道箇所数：${fmtNum(row.totalFacilities)}箇所（令和6年度末）`),
          el('p', '', c ? `収録件数：湖沼 ${c.lakes}件／名水 ${c.meisui}件／水浴場 ${c.bathing}件（当サイト収録分）` : '収録件数を読み込んでいます…'),
          el('p', 'meta', `出典：国土交通省「水道の基本統計」等／確認日：${DATA_DATE}／確認状態：公式情報で確認`));
      } else {
        card.append(el('h3', '', pref), el('p', '', '統計を読み込んでいます…'));
      }
      list.append(card);
    }
    if (!list.children.length) list.append(el('p', '', '該当する都道府県がありません。'));
  };
  search.addEventListener('input', draw);
  sort.addEventListener('change', draw);
  draw();
  loadData(['data/pref-stats.json']).then((rows) => {
    stats = new Map(rows.map((r) => [String(r.prefecture), r]));
    draw();
  }).catch(() => { /* 読み込み失敗時は読み込み中表示のまま */ });
  Promise.all([
    loadData(['data/lakes.json']),
    loadData(['data/meisui.json']),
    loadData(['data/bathing-1.json', 'data/bathing-2.json', 'data/bathing-3.json']),
  ]).then(([lakes, meisui, bathing]) => {
    const next = new Map<string, { lakes: number; meisui: number; bathing: number }>();
    for (const pref of PREFECTURES) next.set(pref, { lakes: 0, meisui: 0, bathing: 0 });
    for (const row of lakes) { const c = next.get(String(row.prefecture)); if (c) c.lakes += 1; }
    for (const row of meisui) { const c = next.get(String(row.prefecture)); if (c) c.meisui += 1; }
    for (const row of bathing) { const c = next.get(String(row.prefecture)); if (c) c.bathing += 1; }
    counts = next;
    draw();
  }).catch(() => { /* 読み込み失敗時は読み込み中表示のまま */ });
  page.append(search, sort, list);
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
  else if (hash.startsWith('#/charts')) renderCharts();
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
