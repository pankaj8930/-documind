import { useEffect, useState } from 'react';
import { askQuestion, deleteDocument, getDocuments, uploadDocument } from '../api.js';
import UploadBox from './UploadBox.jsx';
import DocumentList from './DocumentList.jsx';
import ChatWindow from './ChatWindow.jsx';

export default function Workspace({ user, onLogout }) {
  const [documents, setDocuments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  // One chat per document: { [documentId]: [message, ...] }
  const [chats, setChats] = useState({});
  const [pendingId, setPendingId] = useState(null); // document waiting for an answer
  const [listError, setListError] = useState('');

  useEffect(() => {
    getDocuments()
      // Merge, so an upload that finished first is not overwritten.
      .then((data) => setDocuments((current) => [
        ...current,
        ...data.documents.filter((d) => !current.some((c) => c.documentId === d.documentId)),
      ]))
      .catch((err) => setListError(err.message));
  }, []);

  async function handleUpload(file) {
    const doc = await uploadDocument(file);
    setDocuments((current) => [doc, ...current.filter((d) => d.documentId !== doc.documentId)]);
    setSelectedId(doc.documentId);
    setListError('');
  }

  async function handleDelete({ documentId, fileName }) {
    if (!window.confirm(`Delete "${fileName}"? This cannot be undone.`)) return;
    setListError('');
    try {
      await deleteDocument(documentId);
      setDocuments((current) => current.filter((d) => d.documentId !== documentId));
      setSelectedId((current) => (current === documentId ? null : current));
    } catch (err) {
      setListError(err.message);
    }
  }

  // The id is passed in, so a late answer lands in the right chat even if
  // the user has switched to another document meanwhile.
  function addMessage(documentId, message) {
    setChats((current) => ({
      ...current,
      [documentId]: [...(current[documentId] ?? []), message],
    }));
  }

  async function handleAsk(question) {
    const documentId = selectedId;
    addMessage(documentId, { role: 'user', text: question });
    setPendingId(documentId);
    try {
      const { answer, sources } = await askQuestion(documentId, question);
      addMessage(documentId, { role: 'assistant', text: answer, sources });
    } catch (err) {
      addMessage(documentId, { role: 'error', text: err.message });
    } finally {
      setPendingId(null);
    }
  }

  const selected = documents.find((d) => d.documentId === selectedId);

  return (
    <div className="flex h-screen flex-col bg-slate-50 text-slate-900 md:flex-row">
      <aside className="flex max-h-72 flex-col gap-4 border-b border-slate-200 bg-white p-4 md:max-h-none md:w-72 md:border-r md:border-b-0">
        <h1 className="text-xl font-bold">DocuMind</h1>
        <UploadBox onUpload={handleUpload} />
        {listError && <p className="text-sm text-red-600">{listError}</p>}
        <DocumentList
          documents={documents}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onDelete={handleDelete}
        />
        <div className="mt-auto text-sm">
          <p className="truncate text-slate-500">{user.email}</p>
          <button type="button" onClick={onLogout} className="text-indigo-700 hover:underline">
            Log out
          </button>
        </div>
      </aside>

      <ChatWindow
        document={selected}
        messages={chats[selectedId] ?? []}
        isWaiting={pendingId !== null && pendingId === selectedId}
        isBusy={pendingId !== null}
        onAsk={handleAsk}
      />
    </div>
  );
}
