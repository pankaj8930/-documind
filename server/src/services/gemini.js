import { GoogleGenAI } from '@google/genai';
import httpError from '../utils/httpError.js';

let ai;
export function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY is missing. Add it to server/.env');
    throw httpError(500, 'AI service is not configured');
  }
  ai ??= new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    // Retries rate limits (429) and temporary server errors, waiting longer
    // each time. The SDK does not retry unless we ask it to.
    httpOptions: { retryOptions: { attempts: 4, initialDelay: 2 } },
  });
  return ai;
}

// Google's errors have their own status codes and messages, which
// should not be passed straight to our user.
export function toHttpError(err, message) {
  console.error('Gemini call failed:', err.message);
  if ((err.status ?? err.statusCode) === 429) {
    return httpError(429, 'AI rate limit reached. Wait a minute and try again.');
  }
  return httpError(502, message);
}
