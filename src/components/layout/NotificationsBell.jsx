import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { listDue } from '../../services/activityService';

export default function NotificationsBell() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => listDue().then((d) => { setItems(d); setFailed(false); }).catch(() => setFailed(true)), []);
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener('activities-changed', load);
    return () => { clearInterval(timer); window.removeEventListener('activities-changed', load); };
  }, [load]);

  const now = new Date();
  return (
    <div className="bell">
      <button className="icon" aria-label={`Notifications (${items.length})`} onClick={() => setOpen(!open)}>
        <Bell size={20} />{items.length > 0 && <span className="count">{items.length}</span>}
      </button>
      {open && (
        <>
          <div className="bellscrim" onClick={() => setOpen(false)} />
          <div className="bellmenu" role="menu">
            <strong>Follow-ups due</strong>
            {failed && <p className="muted small">Could not load reminders. Run supabase/followups.sql if you have not yet.</p>}
            {!failed && items.length === 0 && <p className="muted small">Nothing due today.</p>}
            {items.map((a) => (
              <Link key={a.id} to={`/leads/${a.lead_id}`} onClick={() => setOpen(false)}>
                <span>{a.leads?.first_name} {a.leads?.last_name}: {a.description}</span>
                <span className={new Date(a.due_at) < now ? 'error small' : 'muted small'}>{new Date(a.due_at) < now ? 'Overdue - ' : ''}{new Date(a.due_at).toLocaleString()}</span>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
