export default function DocumentList({ documents, selectedId, onSelect, onDelete }) {
  if (!documents.length) {
    return <p className="text-sm text-slate-500">No documents yet.</p>;
  }

  return (
    <ul className="space-y-1 overflow-y-auto">
      {documents.map((doc) => (
        <li
          key={doc.documentId}
          className={`flex items-center gap-1 rounded-lg ${
            doc.documentId === selectedId ? 'bg-indigo-100' : 'hover:bg-slate-100'
          }`}
        >
          {/* Two separate buttons: a button cannot be placed inside another one. */}
          <button type="button" onClick={() => onSelect(doc.documentId)} className="min-w-0 flex-1 px-3 py-2 text-left">
            <span className="block truncate text-sm font-medium">{doc.fileName}</span>
            <span className="text-xs text-slate-500">{doc.pageCount} pages</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(doc)}
            aria-label={`Delete ${doc.fileName}`}
            className="mr-1 rounded px-2 py-1 text-xs text-slate-500 hover:bg-red-100 hover:text-red-700"
          >
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}
