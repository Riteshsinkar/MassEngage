import { useState } from 'react';
import Modal from '../common/Modal';
import { CAMPAIGN_STATUSES, CAMPAIGN_TYPES } from '../../services/campaignService';

export default function CampaignForm({ campaign, onSave, onClose }) {
  const [v, setV] = useState({
    name: campaign?.name || '', description: campaign?.description || '', type: campaign?.type || 'Other',
    status: campaign?.status || 'Planned', start_date: campaign?.start_date || '', end_date: campaign?.end_date || '',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!v.name.trim()) found.name = 'Enter a campaign name.';
    if (v.start_date && v.end_date && v.end_date < v.start_date) found.end_date = 'End date must be on or after the start date.';
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    setFailure('');
    try { await onSave({ ...v, name: v.name.trim() }); } catch (err) { setFailure(err.message); setBusy(false); }
  }

  return (
    <Modal title={campaign ? 'Edit campaign' : 'Create campaign'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="formgrid">
        <label className="full">Name *<input value={v.name} onChange={set('name')} aria-invalid={!!errors.name} />{errors.name && <small className="error">{errors.name}</small>}</label>
        <label className="full">Description<textarea rows="3" value={v.description} onChange={set('description')} /></label>
        <label>Type<select value={v.type} onChange={set('type')}>{CAMPAIGN_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Status<select value={v.status} onChange={set('status')}>{CAMPAIGN_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label>Start date<input type="date" value={v.start_date} onChange={set('start_date')} /></label>
        <label>End date<input type="date" value={v.end_date} onChange={set('end_date')} aria-invalid={!!errors.end_date} />{errors.end_date && <small className="error">{errors.end_date}</small>}</label>
        {failure && <p className="error full" role="alert">{failure}</p>}
        <div className="actions full"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button disabled={busy}>{busy ? 'Saving…' : 'Save campaign'}</button></div>
      </form>
    </Modal>
  );
}
