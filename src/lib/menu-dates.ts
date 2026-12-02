// 店から提供された献立。APIの品名・曜日が変わった場合は新しい案内をそのまま使う。
const pastaNames = ["明太クリームパスタ", "明太子クリームパスタ"];
const dailyPlan = [
  {
    days: "月、火",
    names: ["野菜たっぷりアクアパッツァ", "野菜沢山アクアパッツァ"],
    label: "11月30日（月）・12月1日（火）",
    dish: "野菜沢山アクアパッツァ",
  },
  {
    days: "木、金",
    names: ["コック・オ・ヴァン風"],
    label: "12月3日（木）・4日（金）",
    dish: "コック・オ・ヴァン風",
  },
  {
    days: "土、日",
    names: ["タンドリーチキン バターライス付き"],
    label: "12月5日（土）・6日（日）",
    dish: "タンドリーチキン バターライス付き",
  },
];

export function menuDates(date: Date) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(date);
  const isMenuWeek = today >= "2026-11-30" && today <= "2026-12-06";

  return {
    pasta(name: string, note: string | null) {
      const period = note?.match(/^提供期間[：:][ \t　]*(.+)$/m)?.[1]?.trim();
      if (period) return { name, period };
      if (isMenuWeek && pastaNames.includes(name)) {
        return { name: "明太子クリームパスタ", period: "2026年11月30日（月）〜12月6日（日）" };
      }
      return { name, period: null };
    },
    daily(name: string, days: string | null) {
      const dish = name.trim().replace(/\s+/g, " ");
      const entry =
        isMenuWeek &&
        dailyPlan.find((item) => item.days === days?.trim() && item.names.includes(dish));
      return entry ? { name: entry.dish, days: `2026年${entry.label}` } : { name, days };
    },
    morning(note: string | null) {
      if (note?.replace(/\s+/g, "") === "12月3日10日17日24日29日") {
        return today <= "2026-12-31" ? "2026年12月3日・10日・17日・24日・29日" : undefined;
      }
      return note;
    },
  };
}
