import { useState } from 'react';
import { login, register } from '../api.js';

export default function AuthScreen({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSending(true);
    try {
      const submit = isRegister ? register : login;
      const { user } = await submit(email, password);
      onLogin(user);
    } catch (err) {
      setError(err.message);
      setIsSending(false);
    }
  }

  const inputStyle = 'w-full rounded-lg border border-slate-300 px-3 py-2';

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4 text-slate-900">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3 rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-xl font-bold">DocuMind</h1>
        <p className="text-slate-500">{isRegister ? 'Create an account' : 'Log in to continue'}</p>
        <input
          type="email" required autoComplete="email" placeholder="Email" aria-label="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} className={inputStyle}
        />
        <input
          type="password" required minLength={isRegister ? 8 : undefined}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          placeholder="Password" aria-label="Password"
          value={password} onChange={(e) => setPassword(e.target.value)} className={inputStyle}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit" disabled={isSending}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white disabled:bg-slate-400"
        >
          {isSending ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
        </button>
        <button
          type="button"
          onClick={() => { setIsRegister(!isRegister); setError(''); }}
          className="text-sm text-indigo-700 hover:underline"
        >
          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </main>
  );
}
