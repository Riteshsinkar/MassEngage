import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, LayoutGrid, Users } from 'lucide-react';
import { supabase } from '../services/supabase';

const heading = { login: 'Welcome back', register: 'Create your account', forgot: 'Reset your password', reset: 'Choose a new password' };
const titles = { login: 'Log in', register: 'Create account', forgot: 'Send reset link', reset: 'Set new password' };

export default function AuthPage({ mode }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage('');
    const { name, email, password } = form;
    try {
      const actions = {
        login: () => supabase.auth.signInWithPassword({ email, password }),
        register: () => supabase.auth.signUp({ email, password, options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin } }),
        forgot: () => supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` }),
        reset: () => supabase.auth.updateUser({ password }),
      };
      const { data, error } = await actions[mode]();
      if (error) throw error;
      if (mode === 'reset') navigate('/');
      if (mode === 'forgot') setMessage('If that account exists, a reset link is on its way.');
      if (mode === 'register' && !data.session) setMessage('Check your email to confirm your account.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(false);
    }
  }

  const field = (key, label, type, extra) => (
    <label>{label}
      <input type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...extra} />
    </label>
  );

  return (
    <div className="auth">
      <aside className="brand">
        <h1>MassEngage</h1>
        <p>Turn campaign leads into customers.</p>
        <ul>
          <li><Users size={18} /> Track every lead in one place</li>
          <li><LayoutGrid size={18} /> Move deals through a visual pipeline</li>
          <li><BarChart3 size={18} /> See which campaigns deliver</li>
        </ul>
      </aside>
      <div className="authwrap"><main className="authcard">
      <h2>{heading[mode]}</h2>
      <form onSubmit={submit}>
        {mode === 'register' && field('name', 'Full name', 'text', { pattern: '.*\\S.*' })}
        {mode !== 'reset' && field('email', 'Email', 'email')}
        {mode !== 'forgot' && field('password', 'Password', 'password', mode === 'login' ? {} : { minLength: 8 })}
        <button disabled={busy}>{busy ? 'Please wait…' : titles[mode]}</button>
      </form>
      {message && <p role="status">{message}</p>}
      {mode === 'login' && <p><Link to="/register">Create account</Link> | <Link to="/forgot-password">Forgot password?</Link></p>}
      {(mode === 'register' || mode === 'forgot') && <p><Link to="/login">Back to log in</Link></p>}
    </main></div>
    </div>
  );
}
