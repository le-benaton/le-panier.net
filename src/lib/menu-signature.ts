import { createHash } from "node:crypto";

type Dish = { type: string; name: string; tastingNote: string | null };

export function explicitPastaPeriod(note: string | null) {
  return note?.match(/^提供期間[：:][ \t　]*(.+)$/m)?.[1]?.trim();
}

function normalize(value: string) {
  return value.normalize("NFKC").trim().replace(/\s+/g, " ");
}

export function menuSignature(dishes: Dish[]) {
  if (!dishes.length || dishes.some((dish) => !dish.name?.trim())) {
    throw new Error("比較できる献立がありません。");
  }
  const entries = dishes.map((dish) => {
    let note = "";
    if (dish.type === "WHITE") note = explicitPastaPeriod(dish.tastingNote) || "";
    if (dish.type === "RED" && dish.tastingNote) {
      const days = normalize(dish.tastingNote)
        .split(/[、,・/\s]+/)
        .map((day) => day.replace(/曜(?:日)?$/, ""));
      note = days.every((day) => /^[月火水木金土日]$/.test(day))
        ? [...new Set(days)].sort().join("・")
        : dish.tastingNote;
    }
    return JSON.stringify([dish.type, normalize(dish.name), normalize(note)]);
  });
  return createHash("sha256").update(JSON.stringify(entries.sort())).digest("hex");
}
