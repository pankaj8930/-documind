import { useState } from 'react';

const MAX_FILE_MB = 10; // same limit as the server

export default function UploadBox({ onUpload }) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');

  async function handleChange(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    input.value = ''; // so that choosing the same file again still fires onChange
    setError('');

    // Quick feedback only. The server checks again, since this can be bypassed.
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`File is larger than ${MAX_FILE_MB} MB`);
      return;
    }

    setIsUploading(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div>
      <label
        className={`block rounded-lg px-4 py-2 text-center font-medium text-white focus-within:ring-2 focus-within:ring-indigo-300 ${
          isUploading ? 'bg-slate-400' : 'cursor-pointer bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        {isUploading ? 'Processing…' : 'Upload PDF'}
        <input
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={handleChange}
          disabled={isUploading}
        />
      </label>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
