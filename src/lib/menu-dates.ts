import { explicitPastaPeriod } from "./menu-signature.ts";

const weekdays = ["月", "火", "水", "木", "金", "土", "日"];
const tokyoDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" });

function formatDay(day: Date, previous?: Date) {
  const year = day.getUTCFullYear();
  const month = day.getUTCMonth();
  const showYear = year !== previous?.getUTCFullYear();
  const showMonth = showYear || month !== previous?.getUTCMonth();
  const weekday = weekdays[(day.getUTCDay() + 6) % 7];
  return `${showYear ? year + "年" : ""}${showMonth ? month + 1 + "月" : ""}${day.getUTCDate()}日（${weekday}）`;
}

export function menuDates(date: Date) {
  const today = tokyoDate.format(date);
  // 東京の暦日をUTCの0時で表し、ビルド環境のタイムゾーンに依存せず日付を加減する。
  const monday = new Date(today + "T00:00:00Z");
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const week = weekdays.map((_, offset) => {
    const day = new Date(monday);
    day.setUTCDate(day.getUTCDate() + offset);
    return day;
  });

  return {
    weekStart: monday.toISOString().slice(0, 10),
    pastaPeriod(note: string | null) {
      const explicit = explicitPastaPeriod(note);
      return explicit || `${formatDay(week[0])}〜${formatDay(week[6], week[0])}`;
    },
    dailyDays(note: string | null) {
      if (!note?.trim()) return note;
      const tokens = note.trim().split(/[、,，・/／\s]+/);
      const days = tokens.map((token) => week[weekdays.indexOf(token.replace(/曜(?:日)?$/, ""))]);
      if (days.some((day) => !day)) return note;
      return days.map((day, index) => formatDay(day, days[index - 1])).join("・");
    },
    // この週について店から受け取った品名の訂正。提供期間はすべての料理に同じ週計算を使う。
    dishName(name: string) {
      if (today >= "2026-11-30" && today <= "2026-12-06") {
        if (name === "明太クリームパスタ") return "明太子クリームパスタ";
        if (name === "野菜たっぷりアクアパッツァ") return "野菜沢山アクアパッツァ";
      }
      return name;
    },
    morning(note: string | null) {
      if (note?.replace(/\s+/g, "") === "12月3日10日17日24日29日") {
        return today <= "2026-12-31" ? "2026年12月3日・10日・17日・24日・29日" : undefined;
      }
      return note;
    },
  };
}
