export default function DocumentList({ documents, selectedId, onSelect }) {
  if (!documents.length) {
    return <p className="text-sm text-slate-500">No documents yet.</p>;
  }

  return (
    <ul className="space-y-1 overflow-y-auto">
      {documents.map((doc) => (
        <li key={doc.documentId}>
          <button
            type="button"
            onClick={() => onSelect(doc.documentId)}
            className={`w-full rounded-lg px-3 py-2 text-left ${
              doc.documentId === selectedId ? 'bg-indigo-100' : 'hover:bg-slate-100'
            }`}
          >
            <span className="block truncate text-sm font-medium">{doc.fileName}</span>
            <span className="text-xs text-slate-500">{doc.pageCount} pages</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
