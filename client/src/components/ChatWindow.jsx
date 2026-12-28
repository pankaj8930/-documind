import { useEffect, useRef, useState } from 'react';
import Message from './Message.jsx';

export default function ChatWindow({ document, messages, isWaiting, isBusy, onAsk }) {
  const [question, setQuestion] = useState('');
  const bottomRef = useRef(null);

  // Keep the newest message in view.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, isWaiting]);

  if (!document) {
    return (
      <main className="flex flex-1 items-center justify-center p-6 text-slate-500">
        Upload a PDF or pick one to start asking questions.
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    // One question at a time, to stay within the AI rate limit.
    if (!question.trim() || isBusy) return;
    onAsk(question.trim());
    setQuestion('');
  }

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      <header className="truncate border-b border-slate-200 bg-white px-6 py-3 font-medium">
        {document.fileName}
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.map((message, i) => (
          // Messages are only ever added at the end, so the index is a safe key.
          <Message key={`${document.documentId}-${i}`} {...message} />
        ))}
        {isWaiting && <p className="text-sm text-slate-500">Thinking…</p>}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-200 bg-white p-4">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
          placeholder="Ask about this PDF"
          aria-label="Question"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
        />
        <button
          type="submit"
          disabled={!question.trim() || isBusy}
          className="rounded-lg bg-indigo-600 px-5 py-2 font-medium text-white disabled:bg-slate-300"
        >
          Ask
        </button>
      </form>
    </main>
  );
}
