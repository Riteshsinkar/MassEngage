import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';
import { fetchProfile } from '../services/dashboardService';

function Notice({ state }) {
  return state ? <p className={state.ok ? 'success' : 'error'} role="status">{state.text}</p> : null;
}

export default function Settings() {
  const { session } = useAuth();
  const user = session.user;
  const [name, setName] = useState('');
  const [profileMsg, setProfileMsg] = useState(null);
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState(null);
  const [busy, setBusy] = useState('');

  useEffect(() => { fetchProfile(user.id).then((p) => setName(p?.full_name || '')); }, [user.id]);

  async function saveProfile(e) {
    e.preventDefault();
    if (!name.trim()) return setProfileMsg({ text: 'Enter your name.' });
    setBusy('profile');
    const { data, error } = await supabase.from('profiles').update({ full_name: name.trim() }).eq('id', user.id).select().maybeSingle();
    setBusy('');
    if (error) return setProfileMsg({ text: error.message });
    if (!data) return setProfileMsg({ text: 'Profile row not found for this account.' });
    window.dispatchEvent(new Event('profile-updated'));
    setProfileMsg({ ok: true, text: 'Profile updated.' });
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pw.next.length < 8) return setPwMsg({ text: 'The new password must be at least 8 characters.' });
    if (pw.next !== pw.confirm) return setPwMsg({ text: 'The new passwords do not match.' });
    setBusy('password');
    const check = await supabase.auth.signInWithPassword({ email: user.email, password: pw.current });
    if (check.error) { setBusy(''); return setPwMsg({ text: 'The current password is incorrect.' }); }
    const { error } = await supabase.auth.updateUser({ password: pw.next });
    setBusy('');
    if (error) return setPwMsg({ text: error.message });
    setPw({ current: '', next: '', confirm: '' });
    setPwMsg({ ok: true, text: 'Password changed.' });
  }

  const d = (v) => (v ? new Date(v).toLocaleString() : '-');
  const pwField = (k, label) => <label>{label}<input type="password" autoComplete={k === 'current' ? 'current-password' : 'new-password'} value={pw[k]} onChange={(e) => setPw({ ...pw, [k]: e.target.value })} /></label>;

  return (
    <div className="grid2">
      <div className="panel"><h3>Profile</h3>
        <form onSubmit={saveProfile} noValidate className="stack">
          <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Email<input value={user.email} disabled /></label>
          <button disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Update profile'}</button>
          <Notice state={profileMsg} />
        </form>
      </div>
      <div className="panel"><h3>Change password</h3>
        <form onSubmit={changePassword} noValidate className="stack">
          {pwField('current', 'Current password')}{pwField('next', 'New password')}{pwField('confirm', 'Confirm new password')}
          <button disabled={busy === 'password'}>{busy === 'password' ? 'Saving…' : 'Change password'}</button>
          <Notice state={pwMsg} />
        </form>
      </div>
      <div className="panel"><h3>Account</h3>
        <dl className="details">
          <div><dt className="muted">Email</dt><dd>{user.email}</dd></div>
          <div><dt className="muted">Account created</dt><dd>{d(user.created_at)}</dd></div>
          <div><dt className="muted">Last sign in</dt><dd>{d(user.last_sign_in_at)}</dd></div>
          <div><dt className="muted">User ID</dt><dd>{user.id}</dd></div>
        </dl>
      </div>
    </div>
  );
}
