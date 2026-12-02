import assert from "node:assert/strict";
import test from "node:test";
import { menuSignature } from "../src/lib/menu-signature.ts";
import {
  readCandidate,
  readPublished,
  initialPublication,
  nextPublication,
} from "../tools/menu/publication.mjs";

const pasta = { type: "WHITE", name: "パスタA", tastingNote: null };
const fish = { type: "RED", name: "魚", tastingNote: "月、火" };
const meat = { type: "RED", name: "肉", tastingNote: "木、金" };
const last = { week: "2026-11-30", signature: menuSignature([pasta, fish, meat]), previous: null };
const next = { week: "2026-12-07", signature: last.signature };

test("週越しの据え置きは停止し、順番・料金・曜日表記の違いで通過しない", () => {
  const signature = menuSignature([
    meat,
    pasta,
    { ...fish, tastingNote: "火曜日・月曜", price: 1000 },
  ]);
  assert.throws(() => nextPublication({ ...next, signature }, last), /同じ/);
  assert.equal(nextPublication(last, last).signature, last.signature);
});

test("通常更新による追加・削除、曜日の入れ替え、明示期間の変更を検知する", () => {
  for (const dishes of [
    [pasta, fish, meat, { ...fish, name: "サラダ" }],
    [pasta, fish],
    [pasta, { ...fish, tastingNote: meat.tastingNote }, { ...meat, tastingNote: fish.tastingNote }],
    [{ ...pasta, tastingNote: "提供期間：12月7日から" }, fish, meat],
  ]) {
    const candidate = { ...next, signature: menuSignature(dishes) };
    const published = nextPublication(candidate, last);
    assert.equal(published.previous, last.signature);
    assert.deepEqual(nextPublication(candidate, published), published);
    assert.throws(() => nextPublication(next, published), /同じ/);
    assert.throws(() => nextPublication(last, published), /古い/);
  }
});

test("比較用の週・署名の欠損、空のメニューや認識できない旧HTMLで停止する", () => {
  assert.throws(() => menuSignature([]));
  assert.throws(() => readCandidate("<html></html>"));
  assert.deepEqual(
    readCandidate(
      `<section data-menu-week="${next.week}" data-menu-signature="${next.signature}"></section>`,
    ),
    next,
  );
  assert.deepEqual(readPublished(last), last);
  assert.throws(() => readPublished({ ...last, week: "2026-12-01" }));
  assert.throws(() => readPublished({ ...last, previous: "broken" }));
  assert.throws(() => initialPublication("<section><h2>週替わり・日替わりセット</h2></section>"));
  assert.throws(() => initialPublication('<section data-menu-week="2026-12-07"></section>'));
});

test("2週以上空いた時は実際の比較先の週と最終回後の復旧手順を伝える", () => {
  assert.throws(
    () => nextPublication({ ...next, week: "2026-12-14" }, last),
    (error) =>
      error.message.includes("前回公開した献立（対象週 2026-11-30）") &&
      error.message.includes("Run workflow で main"),
  );
  const current = nextPublication({ ...next, signature: menuSignature([pasta, fish]) }, last);
  assert.throws(() => nextPublication(next, current), /今週の初回公開前の献立/);
});

test("初回切り替えで対象週不明の旧サイトと一致した場合は週を断定せずに停止する", () => {
  assert.throws(
    () => nextPublication(next, { ...last, week: null }),
    /導入前の本番献立（対象週を確認できません）/,
  );
});
