import assert from "node:assert/strict";
import test from "node:test";
import { menuDates } from "../src/lib/menu-dates.ts";

const at = (instant) => menuDates(new Date(instant));

test("日本時間の月曜0時に全ての週替わり・日替わりが翌週に切り替わる", () => {
  const sunday = at("2026-12-06T14:59:59Z");
  const monday = at("2026-12-06T15:00:00Z");
  assert.equal(sunday.pastaPeriod(null), "2026年11月30日（月）〜12月6日（日）");
  assert.equal(monday.pastaPeriod(null), "2026年12月7日（月）〜13日（日）");
  assert.equal(sunday.dailyDays("月、火"), "2026年11月30日（月）・12月1日（火）");
  assert.equal(monday.dailyDays("木曜日・金曜"), "2026年12月10日（木）・11日（金）");
  assert.equal(monday.dailyDays("日"), "2026年12月13日（日）");
  assert.equal(monday.dishName("次の週の料理"), "次の週の料理");
});

test("年越しとうるう日のある週を計算する", () => {
  const newYear = at("2027-01-01T03:00:00Z");
  assert.equal(newYear.pastaPeriod(null), "2026年12月28日（月）〜2027年1月3日（日）");
  assert.equal(newYear.dailyDays("木、金"), "2026年12月31日（木）・2027年1月1日（金）");
  assert.equal(at("2028-02-29T03:00:00Z").dailyDays("火/水"), "2028年2月29日（火）・3月1日（水）");
});

test("店舗指定の期間・日付・臨時案内を保持する", () => {
  const menu = at("2026-12-02T00:00:00Z");
  assert.equal(menu.pastaPeriod("提供期間：2026年12月8日まで"), "2026年12月8日まで");
  for (const note of [null, "", "2026年12月12日", "月、火（祝日を除く）"]) {
    assert.equal(menu.dailyDays(note), note);
  }
});

test("確認済みの12月の営業日に年を付け、期限後は古い日程だけを非表示にする", () => {
  const note = "12月3日 10日 17日 24日 29日";
  assert.equal(at("2026-12-31T14:59:59Z").morning(note), "2026年12月3日・10日・17日・24日・29日");
  const january = at("2026-12-31T15:00:00Z");
  assert.equal(january.morning(note), undefined);
  assert.equal(january.morning("2027年1月7日"), "2027年1月7日");
  assert.equal(january.morning(null), null);
});
