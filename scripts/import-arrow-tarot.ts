import { prisma } from "@/lib/prisma";
import { arrowSlugForCardId, parseArrowKeywords } from "@/lib/tarot/arrow-source";

const SOURCE_NAME = "Arrow Tarot";
const SOURCE_ORIGIN = "https://arrowtarot.com";

async function fetchSource(cardId: string) {
  const slug = arrowSlugForCardId(cardId);
  const endpoint = `${SOURCE_ORIGIN}/wp-json/wp/v2/pages?slug=${encodeURIComponent(slug)}&_fields=slug,link,content`;
  const response = await fetch(endpoint, { headers: { Accept: "application/json", "User-Agent": "VeilwalkerTarot/1.0 keyword importer" } });
  if (!response.ok) throw new Error(`${cardId}: Arrow Tarot returned HTTP ${response.status}.`);
  const pages = await response.json() as Array<{ link: string; content: { rendered: string } }>;
  if (pages.length !== 1) throw new Error(`${cardId}: expected one Arrow Tarot page, found ${pages.length}.`);
  return { ...parseArrowKeywords(pages[0].content.rendered), sourceUrl: pages[0].link };
}

async function main() {
  const cards = await prisma.card.findMany({ select: { id: true }, orderBy: { id: "asc" } });
  if (cards.length !== 78) throw new Error(`Expected 78 database cards before import; found ${cards.length}.`);

  const imported = [];
  for (let index = 0; index < cards.length; index += 6) {
    const batch = cards.slice(index, index + 6);
    imported.push(...await Promise.all(batch.map(async ({ id }) => ({ id, ...await fetchSource(id) }))));
  }
  if (imported.length !== 78 || new Set(imported.map(({ sourceUrl }) => sourceUrl)).size !== 78) throw new Error("Arrow Tarot import must resolve 78 unique source pages.");

  await prisma.$transaction(imported.map(({ id, ...data }) => prisma.card.update({ where: { id }, data: { ...data, sourceName: SOURCE_NAME } })));
  const total = await prisma.card.count({ where: { sourceName: SOURCE_NAME } });
  console.log(JSON.stringify({ imported: imported.length, total }, null, 2));
}

main().finally(() => prisma.$disconnect());
