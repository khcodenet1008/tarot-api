import { prisma } from "@/lib/prisma";
import { readTarotEpub } from "@/lib/tarot/epub-source";

const SOURCE_KEY = "esselmont-ultimate-guide-2017";
const SOURCE_TITLE = "The Ultimate Guide to Tarot Card Meanings";

async function main() {
  const epubPath = process.argv[2] || process.env.TAROT_EPUB_PATH;
  if (!epubPath) throw new Error("Pass an EPUB path or set TAROT_EPUB_PATH.");
  const chapters = readTarotEpub(epubPath);

  const databaseIds = new Set((await prisma.card.findMany({ select: { id: true } })).map(({ id }) => id));
  const missing = chapters.map(({ cardId }) => cardId).filter((cardId) => !databaseIds.has(cardId));
  if (databaseIds.size !== 78 || missing.length) throw new Error(`Database/card mismatch. Database: ${databaseIds.size}; missing: ${missing.join(", ") || "none"}.`);

  await prisma.$transaction(chapters.map(({ cardId, ...chapter }) => prisma.cardSource.upsert({
    where: { cardId_sourceKey: { cardId, sourceKey: SOURCE_KEY } },
    create: {
      cardId, sourceKey: SOURCE_KEY, sourceTitle: SOURCE_TITLE, author: "Brigit Esselmont",
      publisher: "U.S. Games Systems, Inc.", ...chapter,
    },
    update: {
      sourceTitle: SOURCE_TITLE, author: "Brigit Esselmont", publisher: "U.S. Games Systems, Inc.", ...chapter,
    },
  })));

  const sourceRecords = await prisma.cardSource.count({ where: { sourceKey: SOURCE_KEY } });
  const totalSourceRecords = await prisma.cardSource.count();
  console.log(JSON.stringify({ imported: chapters.length, sourceRecords, totalSourceRecords, cardRecords: databaseIds.size }, null, 2));
}

main().finally(() => prisma.$disconnect());
