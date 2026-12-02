import { readFile, writeFile } from "node:fs/promises";
import {
  readCandidate,
  readPublished,
  initialPublication,
  nextPublication,
} from "./publication.mjs";

const candidate = readCandidate(await readFile("out/index.html", "utf8"));
async function getPublished(path) {
  return fetch(new URL(path, "https://le-panier.net"), {
    headers: { "Cache-Control": "no-cache" },
    signal: AbortSignal.timeout(15000),
  });
}

const filename = "menu-publication.json";
const response = await getPublished(filename);
let published;
if (response.status === 404) {
  const homepage = await getPublished("/");
  if (!homepage.ok) throw new Error(`公開メニューの取得に失敗しました (HTTP ${homepage.status})。`);
  published = initialPublication(await homepage.text());
} else {
  if (!response.ok)
    throw new Error(`公開メニューの比較データを取得できません (HTTP ${response.status})。`);
  published = readPublished(await response.json());
}
const next = nextPublication(candidate, published);
// 献立と同じWorkersバージョンの静的アセットに含める。失敗したビルドは比較基準を進めない。
await writeFile("out/" + filename, JSON.stringify(next) + "\n");
console.log(
  `献立の比較完了（公開中: ${published.week ?? "対象週の記載なし"}、今回: ${next.week}）。`,
);
