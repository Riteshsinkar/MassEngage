import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Activity, BarChart3, LayoutDashboard, LayoutGrid, LogOut, Megaphone, Menu, Search, Settings, Users } from 'lucide-react';
import NotificationsBell from './NotificationsBell';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../services/supabase';
import { fetchProfile } from '../../services/dashboardService';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/pipeline', label: 'Pipeline', icon: LayoutGrid },
  { to: '/campaigns', label: 'Campaigns', icon: Megaphone },
  { to: '/activities', label: 'Activities', icon: Activity },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const { session } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const load = () => fetchProfile(session.user.id).then((p) => setName(p?.full_name || ''));
    load();
    window.addEventListener('profile-updated', load);
    return () => window.removeEventListener('profile-updated', load);
  }, [session.user.id]);
  useEffect(() => setMobileOpen(false), [pathname]);

  const displayName = name || session.user.email;
  const title = links.find((l) => (l.end ? pathname === l.to : pathname.startsWith(l.to)))?.label || 'MassEngage';

  function search(e) {
    e.preventDefault();
    navigate(`/leads?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
      <aside className="sidebar">
        <div className="logo">MassEngage</div>
        <nav>
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} title={label}><Icon size={18} /><span>{label}</span></NavLink>
          ))}
        </nav>
        <button className="navbtn" onClick={() => supabase.auth.signOut()} title="Logout"><LogOut size={18} /><span>Logout</span></button>
      </aside>
      <div className="scrim" onClick={() => setMobileOpen(false)} />
      <div className="main">
        <header className="topbar">
          <button className="icon" aria-label="Toggle sidebar" onClick={() => (window.innerWidth < 800 ? setMobileOpen(!mobileOpen) : setCollapsed(!collapsed))}><Menu size={20} /></button>
          <h2>{title}</h2>
          <form className="search" onSubmit={search}>
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search leads" aria-label="Search leads" />
          </form>
          <NotificationsBell />
          <div className="user"><span className="avatar">{displayName[0].toUpperCase()}</span><span className="uname">{displayName}</span></div>
        </header>
        <div className="content" key={pathname}><Outlet /></div>
      </div>
    </div>
  );
}
