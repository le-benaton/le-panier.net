import SectionHeading from "@/app/section-heading";
import { menuSignature } from "@/lib/menu-signature";
import { menuDates } from "@/lib/menu-dates";
import { formatYen } from "@/lib/format";

type MenuItem = {
  name: string;
  price: { sell: string };
  tastingNote: string | null;
  type: "RED" | "WHITE" | "SPARKLING" | "CHAMPAGNE";
  year: number | null;
  threadId: number;
};

async function fetchMenu(): Promise<readonly MenuItem[]> {
  const url = process.env.MENU_API_URL;
  if (!url) {
    throw new Error("MENU_API_URL が未設定です。.env.local に設定してください。");
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) {
    throw new Error(`メニュー API の取得に失敗しました: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

function PriceTag({ price }: { price: string }) {
  return (
    <span className="font-mono text-xs md:text-sm tracking-[0.5px] text-[#6b6b6b] dark:text-[#8a8a8a] whitespace-nowrap">
      {formatYen(price)}
      <span className="opacity-60 text-xs ml-1">(税込)</span>
    </span>
  );
}

function SubTitle({ en, jp }: { en: string; jp: string }) {
  return (
    <div className="mb-[14px] md:mb-5">
      <div className="font-mono text-xs tracking-[3px] uppercase text-[#6b6b6b] dark:text-[#8a8a8a] mb-2">
        {en}
      </div>
      <div className="font-serif text-lg md:text-2xl tracking-[0.5px] text-[#1a2240] dark:text-[#e8e4d9] font-normal">
        {jp}
      </div>
    </div>
  );
}

function MenuDateText({ text }: { text: string }) {
  // 年月日・曜日と直後の区切りを一緒に折り返す。備考の自由文は通常通り表示する。
  const parts = text.split(
    /((?:\d{4}年)?(?:\d{1,2}月)?\d{1,2}日(?:（[月火水木金土日]）)?[・〜]?)/u,
  );
  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="inline-block whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function NamedDish({ name, price }: { name: string; price: string }) {
  return (
    <div className="flex items-baseline gap-3 pt-2.5 md:pt-3.5 flex-wrap">
      <div className="flex-1 min-w-0 text-base md:text-lg tracking-[0.2px] leading-[1.5]">
        {name}
      </div>
      <PriceTag price={price} />
    </div>
  );
}

export default async function WeeklyMenu() {
  const items = await fetchMenu();
  // type の値はワインの色に由来する API 仕様: WHITE=週替わりパスタ / SPARKLING=煮込みセット / RED=日替わり / CHAMPAGNE=モーニング営業日
  const weeklyPasta = items.find((i) => i.type === "WHITE");
  const stewSet = items.find((i) => i.type === "SPARKLING");
  const morning = items.find((i) => i.type === "CHAMPAGNE");
  const dailyItems = items
    .filter((i) => i.type === "RED")
    .sort((a, b) => (a.year ?? Infinity) - (b.year ?? Infinity));
  const dailyPrice = dailyItems[0]?.price.sell;
  const dates = menuDates(new Date());
  const dishes = [weeklyPasta, stewSet, ...dailyItems].filter(
    (item): item is MenuItem => item !== undefined,
  );
  const morningDays = dates.morning(morning?.tastingNote ?? null);

  return (
    <section
      id="weekly-menu"
      data-menu-week={dates.weekStart}
      data-menu-signature={menuSignature(dishes)}
      className="border-y border-black/[0.08] dark:border-white/[0.07] bg-[#f3ede3] dark:bg-[#1a1814] text-[#111] dark:text-[#f1efe9] px-6 pt-14 pb-16 md:px-10 md:pt-[104px] md:pb-28"
    >
      <div className="max-w-[920px] mx-auto">
        <SectionHeading en="Weekly & Daily Menu" jp="週替わり・日替わりセット" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-[72px] mt-3 md:mt-8 items-start">
          <div className="flex flex-col gap-9 md:gap-14">
            {weeklyPasta && (
              <div>
                <SubTitle en="Pasta of the Week" jp="週替わりパスタセット" />
                <p className="text-sm leading-relaxed">
                  <span className="mr-2 inline-block">提供期間</span>{" "}
                  <MenuDateText text={dates.pastaPeriod(weeklyPasta.tastingNote)} />
                </p>
                <NamedDish name={dates.dishName(weeklyPasta.name)} price={weeklyPasta.price.sell} />
              </div>
            )}
            {stewSet && (
              <div>
                <SubTitle en="Stew Set" jp="煮込みセット" />
                <NamedDish name={stewSet.name} price={stewSet.price.sell} />
              </div>
            )}
          </div>

          {dailyItems.length > 0 && (
            <div>
              <div className="flex items-end justify-between gap-3 mb-[14px] md:mb-5">
                <SubTitle en="Daily Specials" jp="日替わりセット" />
                {dailyPrice && (
                  <div className="pb-1">
                    <PriceTag price={dailyPrice} />
                  </div>
                )}
              </div>

              <ul className="list-none p-0 m-0 border-t border-black/[0.14] dark:border-white/[0.14]">
                {dailyItems.map((entry) => (
                  <li
                    key={entry.threadId}
                    className="border-b border-black/[0.14] dark:border-white/[0.14] py-3 md:py-4"
                  >
                    {entry.tastingNote && (
                      <div className="mb-1 text-sm leading-relaxed whitespace-pre-line text-[#606060] dark:text-[#aaa]">
                        <MenuDateText text={dates.dailyDays(entry.tastingNote) ?? ""} />
                      </div>
                    )}
                    <div className="text-base leading-relaxed">{dates.dishName(entry.name)}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <p className="mt-7 md:mt-11 text-xs text-[#6b6b6b] dark:text-[#8a8a8a] text-center">
          メニューは仕入れにより変更の場合があります
        </p>

        {morning && morningDays !== undefined && (
          <div className="mt-9 md:mt-14 pt-9 md:pt-14 border-t border-black/[0.14] dark:border-white/[0.14]">
            <SubTitle en="Morning Hours" jp={morning.name} />
            {morningDays && (
              <div className="text-base md:text-lg leading-[1.7] tracking-[0.2px] whitespace-pre-line">
                <MenuDateText text={morningDays} />
              </div>
            )}
            <div className="mt-2 text-base md:text-lg leading-[1.7] tracking-[0.2px]">
              モーニング営業時間 8:00〜11:00（不定期）
            </div>
            <p className="mt-7 md:mt-11 text-xs text-[#6b6b6b] dark:text-[#8a8a8a] text-center">
              営業日は変更になる場合があります
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
