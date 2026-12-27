import { extractText, getDocumentProxy } from 'unpdf';
import httpError from '../utils/httpError.js';

// A small file can still hold thousands of pages, so size alone is not enough.
const MAX_PAGES = 300;

export async function extractPages(buffer) {
  // The file type sent by the client can be faked, so check the content too.
  // Every PDF starts with "%PDF-".
  if (buffer.subarray(0, 5).toString() !== '%PDF-') {
    throw httpError(415, 'This file is not a real PDF');
  }

  let pdf;
  try {
    // maxImageSize stops one giant image from using up memory.
    pdf = await getDocumentProxy(new Uint8Array(buffer), {
      maxImageSize: 16_777_216,
    });

    if (pdf.numPages > MAX_PAGES) {
      throw httpError(413, `PDF has more than ${MAX_PAGES} pages`);
    }

    // Without mergePages, `text` is an array with one string per page.
    const { text } = await extractText(pdf);
    const pages = text.map((pageText, i) => ({
      pageNumber: i + 1,
      text: pageText.trim(),
    }));

    // Scanned PDFs are only images of text. Reading them would need OCR.
    if (pages.every((page) => !page.text)) {
      throw httpError(422, 'No text found. Is this a scanned PDF?');
    }

    return pages;
  } catch (err) {
    if (err.status) throw err; // already one of our own errors
    if (err.name === 'PasswordException') {
      throw httpError(422, 'PDF is password-protected');
    }
    throw httpError(422, 'Could not read this PDF. It may be damaged.');
  } finally {
    // Free the memory PDF.js holds for this document.
    await pdf?.loadingTask.destroy();
  }
}
