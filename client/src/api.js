// Every call to the server goes through here, so errors are handled in one place.
async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error('Could not reach the server. Is it running?');
  }

  // fetch() does not throw on 4xx or 5xx, so the status is checked by hand.
  // The body may not be JSON, for example when the server is down.
  const data = await response.json().catch(() => null);
  if (response.status === 401) window.dispatchEvent(new Event('unauthorized'));
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'Could not reach the server. Is it running?');
  }
  return data;
}

const postJson = (url, body) =>
  request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

export const getMe = () => request('/api/auth/me');
export const register = (email, password) => postJson('/api/auth/register', { email, password });
export const login = (email, password) => postJson('/api/auth/login', { email, password });
export const logout = () => request('/api/auth/logout', { method: 'POST' });

export const getDocuments = () => request('/api/documents');

export const deleteDocument = (documentId) =>
  request(`/api/documents/${documentId}`, { method: 'DELETE' });

export function uploadDocument(file) {
  const form = new FormData();
  form.append('file', file);
  // No Content-Type header: the browser adds it with the correct boundary.
  return request('/api/documents', { method: 'POST', body: form });
}

export const askQuestion = (documentId, question) =>
  postJson('/api/ask', { documentId, question });
