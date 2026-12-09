import { useState } from 'react';
import Modal from '../common/Modal';
import { SOURCES, STATUSES } from '../../services/leadService';

const EMPTY = { first_name: '', last_name: '', email: '', phone: '', company: '', job_title: '', country: '', city: '', campaign_id: '', source: '', assigned_to: '', status: 'New' };
const TEXT = [['first_name', 'First name *'], ['last_name', 'Last name *'], ['email', 'Email *'], ['phone', 'Phone'], ['company', 'Company'], ['job_title', 'Job title'], ['country', 'Country'], ['city', 'City'], ['assigned_to', 'Assigned to']];

function validate(v) {
  const e = {};
  if (!v.first_name.trim()) e.first_name = 'Enter a first name.';
  if (!v.last_name.trim()) e.last_name = 'Enter a last name.';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.email.trim())) e.email = 'Enter a valid email address.';
  if (v.phone.trim() && !/^[+\d\s().-]{7,20}$/.test(v.phone.trim())) e.phone = 'Use 7-20 digits, spaces, + ( ) - or .';
  return e;
}

export default function LeadForm({ lead, campaigns, onSave, onClose }) {
  const [values, setValues] = useState(() => (lead ? Object.fromEntries(Object.keys(EMPTY).map((k) => [k, lead[k] ?? ''])) : EMPTY));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const set = (k) => (e) => setValues({ ...values, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFailure('');
    try {
      await onSave({ ...values, first_name: values.first_name.trim(), last_name: values.last_name.trim(), email: values.email.trim(), campaign_id: values.campaign_id || null });
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={lead ? 'Edit lead' : 'Add lead'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="formgrid">
        {TEXT.map(([k, label]) => (
          <label key={k}>{label}<input value={values[k]} onChange={set(k)} aria-invalid={!!errors[k]} />{errors[k] && <small className="error">{errors[k]}</small>}</label>
        ))}
        <label>Campaign<select value={values.campaign_id} onChange={set('campaign_id')}><option value="">None</option>{campaigns.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Lead source<select value={values.source} onChange={set('source')}><option value="">Not set</option>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Status<select value={values.status} onChange={set('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        {failure && <p className="error full" role="alert">{failure}</p>}
        <div className="actions full"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button disabled={busy}>{busy ? 'Saving…' : 'Save lead'}</button></div>
      </form>
    </Modal>
  );
}
