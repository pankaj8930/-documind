import { getClient, toHttpError } from './gemini.js';

const MODEL = 'gemini-embedding-2';
// The vector search index must use this same number.
export const DIMENSIONS = 768;
const BATCH_SIZE = 20;

// One API call: returns one vector per text, in the same order.
async function embed(texts) {
  const client = getClient();
  try {
    const response = await client.models.embedContent({
      model: MODEL,
      // Each text is wrapped separately. A plain array of strings would
      // give ONE combined embedding with this model.
      contents: texts.map((text) => ({ parts: [{ text }] })),
      config: { outputDimensionality: DIMENSIONS },
    });

    // A wrong count would attach vectors to the wrong chunks, so stop here.
    if (response.embeddings?.length !== texts.length) {
      throw new Error(`Expected ${texts.length} embeddings, got ${response.embeddings?.length}`);
    }
    return response.embeddings.map((e) => e.values);
  } catch (err) {
    throw toHttpError(err, 'Could not create embeddings. Please try again.');
  }
}

// The model is told what each text is through a prefix. Stored chunks and
// questions use different prefixes, so that a question lands close to the
// text that answers it, not just close to similar questions.
export async function embedDocuments(title, texts) {
  const inputs = texts.map((text) => `title: ${title} | text: ${text}`);
  const vectors = [];

  for (let i = 0; i < inputs.length; i += BATCH_SIZE) {
    vectors.push(...(await embed(inputs.slice(i, i + BATCH_SIZE))));
  }

  return vectors;
}

export async function embedQuestion(question) {
  const [vector] = await embed([`task: question answering | query: ${question}`]);
  return vector;
}
