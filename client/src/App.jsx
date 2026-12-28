import { useEffect, useState } from 'react';
import { getMe, logout } from './api.js';
import AuthScreen from './components/AuthScreen.jsx';
import Workspace from './components/Workspace.jsx';

export default function App() {
  // undefined = still checking, null = logged out
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    // api.js sends this when a session has expired.
    const onExpired = () => setUser(null);
    window.addEventListener('unauthorized', onExpired);
    // The cookie cannot be read here, so ask the server who is logged in.
    getMe()
      .then((data) => setUser(data.user))
      .catch(() => setUser(null));
    return () => window.removeEventListener('unauthorized', onExpired);
  }, []);

  async function handleLogout() {
    try {
      await logout();
      setUser(null);
    } catch (err) {
      // The cookie is still there, so do not pretend to be logged out.
      alert(err.message);
    }
  }

  if (user === undefined) return <p className="p-6 text-slate-500">Loading…</p>;
  if (!user) return <AuthScreen onLogin={setUser} />;
  // The key gives each user a fresh workspace, with nothing left over.
  return <Workspace key={user.id} user={user} onLogout={handleLogout} />;
}
