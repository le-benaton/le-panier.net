import assert from "node:assert/strict";
import test from "node:test";
import { menuDates } from "../src/lib/menu-dates.ts";

const at = (instant) => menuDates(new Date(instant));

test("店が確認した週だけ、日本時間でパスタと日替わりの提供日を表示する", () => {
  for (const instant of ["2026-11-29T15:00:00Z", "2026-12-06T14:59:59Z"]) {
    const menu = at(instant);
    assert.deepEqual(menu.pasta("明太クリームパスタ", null), {
      name: "明太子クリームパスタ",
      period: "2026年11月30日（月）〜12月6日（日）",
    });
    assert.equal(
      menu.daily("タンドリーチキン\u00a0バターライス付き", "土、日").days,
      "2026年12月5日（土）・6日（日）",
    );
  }
  for (const instant of ["2026-11-29T14:59:59Z", "2026-12-06T15:00:00Z"]) {
    assert.equal(at(instant).pasta("明太クリームパスタ", null).period, null);
    assert.equal(at(instant).daily("野菜たっぷりアクアパッツァ", "月、火").days, "月、火");
  }
});

test("新しい品名・備考・曜日は店の入力を優先する", () => {
  const menu = at("2026-12-02T00:00:00Z");
  assert.equal(menu.pasta("新しいパスタ", null).period, null);
  assert.equal(
    menu.pasta("明太クリームパスタ", "提供期間：2026年12月8日まで").period,
    "2026年12月8日まで",
  );
  assert.deepEqual(menu.daily("新しい料理", "月、火"), { name: "新しい料理", days: "月、火" });
  assert.equal(menu.daily("コック・オ・ヴァン風", "金").days, "金");
});

test("確認済みの12月の営業日に年を付け、期限後は古い日程だけを非表示にする", () => {
  const note = "12月3日 10日 17日 24日 29日";
  assert.equal(at("2026-12-31T14:59:59Z").morning(note), "2026年12月3日・10日・17日・24日・29日");
  const january = at("2026-12-31T15:00:00Z");
  assert.equal(january.morning(note), undefined);
  assert.equal(january.morning("2027年1月7日"), "2027年1月7日");
  assert.equal(january.morning(null), null);
});
