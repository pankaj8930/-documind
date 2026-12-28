const STYLES = {
  user: 'ml-auto bg-indigo-600 text-white',
  assistant: 'bg-white border border-slate-200',
  error: 'bg-red-50 border border-red-200 text-red-700',
};

export default function Message({ role, text, sources = [] }) {
  return (
    <div className={`w-fit max-w-2xl rounded-lg px-4 py-3 ${STYLES[role]}`}>
      {/* Rendered as plain text, so nothing from the PDF or the model runs as HTML. */}
      <p className="whitespace-pre-wrap">{text}</p>

      {sources.length > 0 && (
        <div className="mt-3 space-y-1 border-t border-slate-200 pt-2">
          {sources.map((source, i) => (
            <details key={i} className="text-sm">
              <summary className="cursor-pointer text-indigo-700">Source: page {source.pageNumber}</summary>
              <p className="mt-1 whitespace-pre-wrap text-slate-600">{source.text}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
