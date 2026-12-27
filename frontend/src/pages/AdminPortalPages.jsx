import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, BarChart3, CalendarCheck2, CalendarClock, CalendarDays, CalendarHeart, CheckCircle2, Clock3, LoaderCircle, Mail, Moon, RefreshCw, Settings, Sun, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { friendlyError } from '../lib/supabase';
import { listAppointments } from '../services/plannerApi';

function useAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    listAppointments().then(rows => { if (active) setAppointments(rows); })
      .catch(err => { if (active) setError(friendlyError(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reload]);
  return { appointments, loading, error, refresh: () => setReload(value => value + 1) };
}

export function AdminDashboardPage() {
  const { appointments, loading, error, refresh } = useAppointments();
  const pending = appointments.filter(item => item.status === 'pending').length;
  const approved = appointments.filter(item => item.status === 'approved').length;
  const completed = appointments.filter(item => item.status === 'completed').length;
  const latest = [...appointments].sort((a, b) => `${b.created_at || b.appointment_date}`.localeCompare(`${a.created_at || a.appointment_date}`)).slice(0, 5);

  return <main className="admin-content">
    <section className="admin-welcome">
      <div><span className="admin-eyebrow">YOUR BOOKING DESK</span><h1>Welcome to Foreverly.</h1><p>Review client requests, keep appointments organized, and stay close to every celebration.</p></div>
      <div className="admin-welcome-art" aria-hidden="true"><CalendarHeart size={33}/><span>Made for<br/>their forever</span></div>
    </section>
    <div className="admin-section-title"><div><span className="admin-eyebrow">AT A GLANCE</span><h2>Appointment overview</h2></div><button className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <section className="admin-stat-grid" aria-label="Appointment overview">
      <AdminStat icon={CalendarHeart} label="All appointments" value={loading ? '—' : appointments.length} detail="Client bookings received"/>
      <AdminStat icon={CalendarClock} label="Pending review" value={loading ? '—' : pending} detail="Need your attention" tone="gold"/>
      <AdminStat icon={CalendarCheck2} label="Approved" value={loading ? '—' : approved} detail="Scheduled with clients" tone="green"/>
      <AdminStat icon={CheckCircle2} label="Completed" value={loading ? '—' : completed} detail="Appointments finished" tone="neutral"/>
    </section>
    <section className="admin-dashboard-grid">
      <article className="admin-panel admin-recent-panel">
        <div className="admin-panel-heading"><div><span className="admin-eyebrow">LATEST ACTIVITY</span><h2>Recent client requests</h2></div><Link to="/appointments">View all <ArrowRight size={15}/></Link></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading requests…</div> : latest.length ? <div className="admin-recent-list">{latest.map(item => <div className="admin-recent-item" key={item.id}><span className="admin-client-avatar">{initials(item.bride_name, item.partner_name)}</span><div className="admin-recent-client"><strong>{coupleName(item)}</strong><small>{item.contact_email || 'No email provided'}</small></div><div className="admin-recent-date"><strong>{formatDate(item.appointment_date)}</strong><Status status={item.status}/></div></div>)}</div> : <div className="admin-empty"><CalendarHeart size={22}/><strong>No client requests yet</strong><p>New requests from the client page will appear here.</p></div>}
      </article>
      <aside className="admin-panel admin-action-panel"><span className="admin-eyebrow">QUICK ACCESS</span><h2>Keep things moving.</h2><p>Review new requests and check your upcoming appointment schedule.</p><Link className="admin-action-link" to="/appointments"><span><CalendarHeart size={18}/><strong>Review appointments</strong></span><ArrowRight size={16}/></Link><Link className="admin-action-link" to="/calendar"><span><CalendarDaysIcon/><strong>Open calendar</strong></span><ArrowRight size={16}/></Link><div className="admin-panel-note"><Activity size={15}/> Client-submitted wedding details stay with each request.</div></aside>
    </section>
  </main>;
}

function AdminStat({ icon: Icon, label, value, detail, tone = '' }) {
  return <article className={`admin-stat-card ${tone}`}><div className="admin-stat-top"><span>{label}</span><Icon size={18}/></div><strong className="admin-stat-value">{value}</strong><small>{detail}</small></article>;
}

export function AdminClientsPage() {
  const { appointments, loading, error, refresh } = useAppointments();
  const clients = useMemo(() => {
    const grouped = new Map();
    for (const item of appointments) {
      const key = (item.contact_email || `${item.bride_name}|${item.partner_name}`).toLowerCase();
      const current = grouped.get(key) || { ...item, requests: 0 };
      current.requests += 1;
      if (`${item.appointment_date} ${item.appointment_time || ''}` > `${current.appointment_date} ${current.appointment_time || ''}`) Object.assign(current, item);
      grouped.set(key, current);
    }
    return [...grouped.values()].sort((a, b) => coupleName(a).localeCompare(coupleName(b)));
  }, [appointments]);
  return <main className="admin-content"><PageIntro eyebrow="CLIENT DIRECTORY" title="Clients" copy="Couples who have contacted Foreverly through the appointment request page." icon={UsersRound}/>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <section className="admin-panel admin-table-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">CLIENTS</span><h2>{loading ? 'Loading clients…' : `${clients.length} ${clients.length === 1 ? 'couple' : 'couples'}`}</h2></div></div>
      {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading clients…</div> : clients.length ? <div className="admin-table-scroll"><table className="admin-table"><thead><tr><th>Couple</th><th>Contact</th><th>Latest requested date</th><th>Requests</th><th>Status</th></tr></thead><tbody>{clients.map(client => <tr key={client.contact_email || client.id}><td><strong>{coupleName(client)}</strong></td><td>{client.contact_email || client.contact_phone || 'No contact details'}</td><td>{formatDate(client.appointment_date)}</td><td>{client.requests}</td><td><Status status={client.status}/></td></tr>)}</tbody></table></div> : <div className="admin-empty"><UsersRound size={22}/><strong>No clients to show yet</strong><p>Client details appear here after someone submits an appointment request.</p></div>}
    </section>
  </main>;
}

export function AdminCalendarPage() {
  const { appointments, loading, error, refresh } = useAppointments();
  const upcoming = appointments.filter(item => ['pending', 'approved'].includes(item.status) && item.appointment_date >= today()).sort((a, b) => `${a.appointment_date}${a.appointment_time || ''}`.localeCompare(`${b.appointment_date}${b.appointment_time || ''}`));
  return <main className="admin-content"><PageIntro eyebrow="SCHEDULE" title="Appointment calendar" copy="A clear view of pending requests and approved client appointments." icon={CalendarDays}/>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <section className="admin-panel admin-schedule-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">UPCOMING</span><h2>Upcoming appointments</h2></div><Link to="/appointments">Manage requests <ArrowRight size={15}/></Link></div>
      {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading schedule…</div> : upcoming.length ? <div className="admin-schedule-list">{upcoming.map(item => <article className="admin-schedule-item" key={item.id}><div className="admin-schedule-date"><strong>{new Date(`${item.appointment_date}T00:00:00`).toLocaleDateString(undefined, { day: '2-digit' })}</strong><span>{new Date(`${item.appointment_date}T00:00:00`).toLocaleDateString(undefined, { month: 'short' })}</span></div><div className="admin-schedule-copy"><strong>{coupleName(item)}</strong><span>{item.venue_name || 'Venue to be confirmed'}{item.appointment_time ? ` · ${formatTime(item.appointment_time)}` : ''}</span></div><Status status={item.status}/></article>)}</div> : <div className="admin-empty"><Clock3 size={22}/><strong>Your schedule is clear</strong><p>Upcoming client requests and approved appointments will appear here.</p></div>}
    </section>
  </main>;
}

export function AdminReportsPage() {
  const { appointments, loading, error, refresh } = useAppointments();
  const statusNames = ['pending', 'approved', 'completed', 'rejected', 'cancelled'];
  const statusCounts = Object.fromEntries(statusNames.map(status => [status, appointments.filter(item => item.status === status).length]));
  const approvedTotal = statusCounts.approved + statusCounts.completed;
  const approvalRate = appointments.length ? Math.round((approvedTotal / appointments.length) * 100) : 0;
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
  const thisMonth = appointments.filter(item => item.appointment_date && new Date(`${item.appointment_date}T00:00:00`) >= monthStart).length;
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(); date.setDate(1); date.setHours(0, 0, 0, 0); date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return { label: date.toLocaleDateString(undefined, { month: 'short' }), key, count: appointments.filter(item => item.appointment_date?.startsWith(key)).length };
  });
  const maxCount = Math.max(...monthly.map(item => item.count), 1);

  return <main className="admin-content">
    <PageIntro eyebrow="PERFORMANCE OVERVIEW" title="Reports" copy="Track request volume and appointment outcomes across Foreverly." icon={BarChart3}/>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <div className="admin-section-title admin-report-heading"><div><span className="admin-eyebrow">YOUR BUSINESS AT A GLANCE</span><h2>Appointment insights</h2></div><button className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15}/> Refresh</button></div>
    <section className="admin-stat-grid admin-report-stats" aria-label="Appointment report summary">
      <AdminStat icon={CalendarHeart} label="Total requests" value={loading ? '—' : appointments.length} detail="All client submissions"/>
      <AdminStat icon={CalendarClock} label="Scheduled this month" value={loading ? '—' : thisMonth} detail="Appointments on the calendar" tone="gold"/>
      <AdminStat icon={CheckCircle2} label="Approved or completed" value={loading ? '—' : approvedTotal} detail={`${approvalRate}% of all requests`} tone="green"/>
      <AdminStat icon={Clock3} label="Awaiting review" value={loading ? '—' : statusCounts.pending} detail="Pending client requests" tone="neutral"/>
    </section>
    <section className="admin-report-grid">
      <article className="admin-panel admin-report-chart"><div className="admin-panel-heading"><div><span className="admin-eyebrow">SCHEDULE ACTIVITY</span><h2>Last six months</h2></div><span className="admin-report-unit">Scheduled dates</span></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading report…</div> : <div className="admin-bars" role="img" aria-label="Scheduled appointments for the last six months">{monthly.map(item => <div className="admin-bar-column" key={item.key}><strong>{item.count}</strong><div className="admin-bar-track"><span style={{ height: `${item.count ? Math.max((item.count / maxCount) * 100, 5) : 0}%` }}/></div><small>{item.label}</small></div>)}</div>}
      </article>
      <article className="admin-panel admin-report-status"><div className="admin-panel-heading"><div><span className="admin-eyebrow">BOOKING PIPELINE</span><h2>Request status</h2></div></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading report…</div> : <div className="admin-status-breakdown">{statusNames.map(status => <div className="admin-status-row" key={status}><span><i className={`admin-status-dot ${status}`}/>{status[0].toUpperCase() + status.slice(1)}</span><strong>{statusCounts[status]}</strong></div>)}</div>}
      </article>
    </section>
    {!loading && !appointments.length && !error && <div className="admin-report-note"><BarChart3 size={16}/> Reports will fill in as clients submit appointment requests.</div>}
  </main>;
}

export function AdminSettingsPage({ user, theme, setTheme }) {
  return <main className="admin-content"><PageIntro eyebrow="WORKSPACE PREFERENCES" title="Settings" copy="Manage your admin workspace appearance and account details." icon={SettingsIcon}/>
    <section className="admin-panel admin-settings-panel"><div className="admin-panel-heading"><div><span className="admin-eyebrow">ACCOUNT</span><h2>Administrator</h2></div></div><div className="admin-setting-row"><span className="admin-setting-icon"><Mail size={18}/></span><div><strong>Account email</strong><small>{user.email}</small></div></div><div className="admin-setting-row"><span className="admin-setting-icon">{theme === 'dark' ? <Moon size={18}/> : <Sun size={18}/>}</span><div><strong>Appearance</strong><small>{theme === 'dark' ? 'Dark theme' : 'Light theme'}</small></div><button className="admin-theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>Switch to {theme === 'dark' ? 'light' : 'dark'}</button></div></section>
  </main>;
}

function PageIntro({ eyebrow, title, copy, icon: Icon }) { return <section className="admin-page-intro"><span className="admin-page-icon"><Icon size={22}/></span><div><span className="admin-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{copy}</p></div></section>; }
function Status({ status }) { return <span className={`admin-status ${status || 'pending'}`}>{(status || 'pending').replace(/^./, c => c.toUpperCase())}</span>; }
function coupleName(item) { return [item.bride_name, item.partner_name].filter(Boolean).join(' & ') || 'Client couple'; }
function initials(a = '', b = '') { return `${a.trim().charAt(0)}${b.trim().charAt(0)}`.toUpperCase() || 'F'; }
function formatDate(value) { if (!value) return 'Date to be confirmed'; const date = new Date(`${value}T00:00:00`); return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); }
function formatTime(value) { const [hours, minutes] = value.split(':'); const date = new Date(); date.setHours(Number(hours), Number(minutes), 0, 0); return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); }
function today() { return new Date().toISOString().slice(0, 10); }
function CalendarDaysIcon() { return <CalendarDays size={18}/>; }
function SettingsIcon(props) { return <Settings {...props}/>; }
