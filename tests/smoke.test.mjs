import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
test('未確認と未取得の表示がある', () => {
  assert.match(main, /未確認/);
  assert.match(main, /未取得/);
});
test('公的情報源リンクがある', () => {
  assert.match(main, /mlit\.go\.jp/);
  assert.match(main, /env\.go\.jp/);
});
test('公開サイトにGit情報がない', () => {
  assert.doesNotMatch(main, /github/i);
});
import { readFileSync as readJson } from 'node:fs';
const load = (name) => JSON.parse(readJson(new URL(`../public/data/${name}`, import.meta.url), 'utf8'));
test('実データ件数', () => {
  assert.equal(load('rivers109.json').length, 109);
  assert.equal(load('lakes.json').length, 556);
  assert.equal([1,2,3,4].reduce((n,i)=>n+load(`osm-water-${i}.json`).length,0), 3359);
  assert.equal([1,2,3].reduce((n,i)=>n+load(`bathing-${i}.json`).length,0), 731);
  assert.equal([1,2,3].reduce((n,i)=>n+load(`amedas-${i}.json`).length,0), 1286);
  assert.equal(load('pref-stats.json').length, 47);
  assert.equal(Array.from({length:12},(_,i)=>i+1).reduce((n,i)=>n+load(`stats-${i}.json`).length,0), 10805);
  assert.equal(load('meisui.json').length, 200);
  assert.equal(load('catalog.json').length, 227);
});
test('出典・利用条件表示がある', () => {
  assert.match(main, /PDL1\.0/);
  assert.match(main, /ODbL/);
  assert.match(main, /取得日/);
});

test('グラフ・マップ画面がある', () => {
  assert.match(main, /全国水マップ/);
  assert.match(main, /長期統計グラフ/);
  assert.match(main, /普及率の比較/);
  assert.match(main, /欠損年は線を切って/);
  assert.match(main, /#\/charts/);
});

test('目録拡充とCSV保存・地域並び替えがある', () => {
  assert.match(main, /count: 227/);
  assert.match(main, /絞り込み結果をCSVで保存/);
  assert.match(main, /普及率の差が大きい順/);
});

test('水浴場判定内訳・湖沼ランキング・地域収録件数がある', () => {
  assert.match(main, /水浴場水質判定の内訳/);
  assert.match(main, /遊泳可否を示すものではありません/);
  assert.match(main, /湖沼の最大水深・水面標高ランキング/);
  assert.match(main, /収録件数：湖沼/);
});

test('長期統計の2地域比較・OSM内訳・名水都道府県別件数がある', () => {
  assert.match(main, /比較する地域を選択/);
  assert.match(main, /chart-line-compare/);
  assert.match(main, /ダム・滝・湧水の種類別内訳と高さランキング/);
  assert.match(main, /公式の堤高とは限りません/);
  assert.match(main, /名水百選・平成の名水百選の都道府県別件数/);
  assert.match(main, /飲用に適することを保証するものではありません/);
});
