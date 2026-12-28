// Starting values. Phase 8 will show whether they should change.
const CHUNK_SIZE = 1000; // characters
const OVERLAP = 200; // characters shared by neighbouring chunks

// Each page is split on its own, so every chunk has exactly one page to cite.
export function chunkPages(pages) {
  return pages.flatMap(({ pageNumber, text }) =>
    splitText(text).map((chunkText) => ({ pageNumber, text: chunkText }))
  );
}

function splitText(text) {
  const chunks = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + CHUNK_SIZE, text.length);

    // Cut at a space or line break so that a word is not split in half.
    // Only look in the second half, so that chunks do not become tiny.
    if (end < text.length) {
      const cut = Math.max(text.lastIndexOf(' ', end), text.lastIndexOf('\n', end));
      if (cut > start + CHUNK_SIZE / 2) end = cut;
    }

    const chunk = text.slice(start, end).trim();
    if (chunk) chunks.push(chunk);

    if (end === text.length) break;
    start = end - OVERLAP; // step back to create the overlap
  }

  return chunks;
}
