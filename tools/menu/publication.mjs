import domino from "@mixmark-io/domino";
import { menuSignature } from "../../src/lib/menu-signature.ts";

function isWeek(week) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(week)) return false;
  const date = new Date(week + "T00:00:00Z");
  return date.getUTCDay() === 1 && date.toISOString().slice(0, 10) === week;
}

function isSignature(value) {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

export function readCandidate(html) {
  const el = domino.createDocument(html).querySelector("[data-menu-week]");
  const week = el?.getAttribute("data-menu-week");
  const signature = el?.getAttribute("data-menu-signature");
  if (!isWeek(week) || !isSignature(signature))
    throw new Error("今回のビルドの献立を読み取れません。");
  return { week, signature };
}

export function readPublished(state) {
  if (
    !state ||
    !isWeek(state.week) ||
    !isSignature(state.signature) ||
    !(state.previous === null || isSignature(state.previous))
  ) {
    throw new Error("本番の献立比較データが正しくありません。");
  }
  return state;
}

export function initialPublication(html) {
  // 比較ファイル導入前の公開ページは、実際に掲載している品名・曜日から復元する。
  const doc = domino.createDocument(html);
  if (doc.querySelector("[data-menu-week]"))
    throw new Error("本番の献立比較ファイルが見つかりません。");
  const title = Array.from(doc.querySelectorAll("section h2")).find(
    (el) => el.textContent.trim() === "週替わり・日替わりセット",
  );
  const section = title?.closest("section");
  if (!section) throw new Error("公開中の週間メニューが見つかりません。");
  const dishes = [];
  for (const el of section.querySelectorAll(".flex-1")) {
    const block = el.parentElement.parentElement;
    const heading = block.firstElementChild.textContent;
    const type = heading.includes("週替わりパスタセット")
      ? "WHITE"
      : heading.includes("煮込みセット")
        ? "SPARKLING"
        : null;
    if (!type) throw new Error("公開中の料理区分を特定できません。");
    dishes.push({ type, name: el.textContent, tastingNote: null });
  }
  for (const row of section.querySelectorAll("ul li")) {
    if (row.children.length !== 2) throw new Error("公開中の日替わりを読み取れません。");
    dishes.push({
      type: "RED",
      name: row.lastElementChild.textContent,
      tastingNote: row.firstElementChild.textContent,
    });
  }
  if (
    !dishes.some((dish) => dish.type === "WHITE") ||
    !dishes.some((dish) => dish.type === "RED")
  ) {
    throw new Error("公開中の比較用の献立をすべて読み取れません。");
  }
  const signature = menuSignature(dishes);
  // 2026年11月30日週に店舗確認済みの公開献立（価格・表示順は対象外）。
  const week =
    signature === "5cc348a79065801a9f5818362df4f989978b2e259f9edb67fc9ff5a66e548c4b"
      ? "2026-11-30"
      : null;
  return { week, signature, previous: null };
}

export function nextPublication(candidate, published) {
  if (published.week && published.week > candidate.week)
    throw new Error("公開中の献立より古い対象週です。");
  const previous = published.week === candidate.week ? published.previous : published.signature;
  if (candidate.signature === previous) {
    const baseline =
      published.week === candidate.week
        ? "今週の初回公開前の献立"
        : published.week
          ? `前回公開した献立（対象週 ${published.week}）`
          : "導入前の本番献立（対象週を確認できません）";
    throw new Error(
      `対象週 ${candidate.week} の献立は${baseline}と同じです。デプロイを中止し、公開中の版を維持します。\n` +
        "メニュー更新後は月曜の次の定期実行で再取得します。最終回の後は、配信担当者が Actions → Scheduled deploy to Cloudflare → Run workflow で main を選び、新しく実行してください。",
    );
  }
  return { ...candidate, previous };
}
