// Measures retrieval and "not found" behaviour. Run: npm run eval
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import mongoose from 'mongoose';
import { connectDb } from '../src/config/db.js';
import Document from '../src/models/Document.js';
import { searchChunks } from '../src/services/search.js';
import { answerQuestion, NOT_FOUND } from '../src/services/answer.js';

// Pause between questions, to stay under the free tier's per-minute limit.
const DELAY_MS = 5000;

const { fileName, answerable, unanswerable } = JSON.parse(
  await readFile(new URL('./questions.json', import.meta.url), 'utf8')
);

await connectDb();
try {
  // The newest upload, so that re-ingesting after a change needs no edits here.
  const doc = await Document.findOne({ fileName }).sort({ createdAt: -1 });
  if (!doc) throw new Error(`Upload ${fileName} in the app first.`);

  // ranks: position of the first correct page (1 to 5), or 0 if it is missing.
  const ranks = [];
  for (const { question, pages } of answerable) {
    const results = await searchChunks(doc._id, question);
    // No results at all means a broken index, not a bad score.
    if (!results.length) throw new Error('Search returned nothing. Run: npm run create-index');
    const got = results.map((r) => r.pageNumber);
    const rank = got.findIndex((page) => pages.includes(page)) + 1;
    ranks.push(rank);
    console.log(`${rank ? `rank ${rank}` : 'MISS  '} | expected ${pages} | got ${got} | ${question}`);
    await sleep(DELAY_MS);
  }

  let refused = 0;
  console.log('\nQuestions the PDF does not answer:');
  for (const question of unanswerable) {
    const { answer } = await answerQuestion(doc._id, question);
    const ok = answer === NOT_FOUND;
    if (ok) refused++;
    console.log(`${ok ? 'refused ' : 'ANSWERED'} | ${question}`);
    if (!ok) console.log(`           ${answer}`);
    await sleep(DELAY_MS);
  }

  const percent = (count, total) => `${count}/${total} (${((100 * count) / total).toFixed(1)}%)`;
  const total = ranks.length;
  console.log(`\nHit@1:     ${percent(ranks.filter((r) => r === 1).length, total)}`);
  console.log(`Hit@5:     ${percent(ranks.filter((r) => r > 0).length, total)}`);
  console.log(`MRR:       ${(ranks.reduce((sum, r) => sum + (r ? 1 / r : 0), 0) / total).toFixed(3)}`);
  console.log(`Not found: ${percent(refused, unanswerable.length)}`);
} catch (err) {
  console.error(`Evaluation stopped: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
