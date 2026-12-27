import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowRight, BarChart3, CalendarCheck2, CalendarClock, CalendarDays, CalendarHeart, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Download, LoaderCircle, Mail, MapPin, Moon, RefreshCw, Settings, Sun, UsersRound } from 'lucide-react';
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
  const [visibleMonth, setVisibleMonth] = useState(() => { const date = new Date(); return new Date(date.getFullYear(), date.getMonth(), 1); });
  const [selectedDate, setSelectedDate] = useState(() => localDateKey(new Date()));
  const todayKey = localDateKey(new Date());
  const monthLabel = visibleMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const activeAppointments = appointments.filter(item => ['pending', 'approved', 'completed'].includes(item.status) && item.appointment_date);
  const monthKey = `${visibleMonth.getFullYear()}-${String(visibleMonth.getMonth() + 1).padStart(2, '0')}`;
  const monthAppointments = activeAppointments.filter(item => item.appointment_date.startsWith(monthKey));
  const monthPending = monthAppointments.filter(item => item.status === 'pending').length;
  const monthConfirmed = monthAppointments.filter(item => ['approved', 'completed'].includes(item.status)).length;
  const plannedDays = new Set(monthAppointments.map(item => item.appointment_date)).size;
  const appointmentsByDate = activeAppointments.reduce((grouped, item) => {
    (grouped[item.appointment_date] ||= []).push(item);
    return grouped;
  }, {});
  Object.values(appointmentsByDate).forEach(dayItems => dayItems.sort((a, b) => `${a.appointment_time || '99:99'}${a.bride_name || ''}`.localeCompare(`${b.appointment_time || '99:99'}${b.bride_name || ''}`)));
  const firstCell = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1 - visibleMonth.getDay());
  const daysInMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
  const calendarCellCount = Math.ceil((visibleMonth.getDay() + daysInMonth) / 7) * 7;
  const dates = Array.from({ length: calendarCellCount }, (_, index) => { const date = new Date(firstCell); date.setDate(firstCell.getDate() + index); return date; });
  const selectedAppointments = appointmentsByDate[selectedDate] || [];
  const selectedDateObject = parseLocalDate(selectedDate);
  const changeMonth = (offset) => {
    const next = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    setVisibleMonth(next);
    setSelectedDate(localDateKey(next));
  };
  const goToToday = () => {
    const now = new Date();
    setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(localDateKey(now));
  };

  return <main className="admin-content">
    <PageIntro eyebrow="SCHEDULE" title="Appointment calendar" copy="See every client appointment by date and keep the schedule in view." icon={CalendarDays}/>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <section className="admin-calendar-summary" aria-label={`${monthLabel} appointment summary`}>
      <article className="admin-calendar-summary-card"><span className="admin-calendar-summary-icon"><CalendarHeart size={17}/></span><div><small>APPOINTMENTS THIS MONTH</small><strong>{loading ? '—' : monthAppointments.length}</strong><span>{plannedDays ? `${plannedDays} ${plannedDays === 1 ? 'day' : 'days'} with plans` : 'Your month, at a glance'}</span></div><span className="admin-calendar-summary-watermark">01</span></article>
      <article className="admin-calendar-summary-card"><span className="admin-calendar-summary-icon pending"><Clock3 size={17}/></span><div><small>AWAITING REVIEW</small><strong>{loading ? '—' : monthPending}</strong><span>{monthPending ? 'Requests to look over' : 'Nothing waiting for review'}</span></div><span className="admin-calendar-summary-watermark">02</span></article>
      <article className="admin-calendar-summary-card"><span className="admin-calendar-summary-icon confirmed"><CalendarCheck2 size={17}/></span><div><small>APPROVED & COMPLETED</small><strong>{loading ? '—' : monthConfirmed}</strong><span>{monthConfirmed ? 'Confirmed dates on your calendar' : 'Confirmed dates will appear here'}</span></div><span className="admin-calendar-summary-watermark">03</span></article>
    </section>
    <section className="admin-calendar-layout">
      <article className="admin-panel admin-calendar-panel">
        <div className="admin-calendar-toolbar">
          <div className="admin-calendar-month"><span className="admin-eyebrow"><CalendarDays size={12}/> MONTH VIEW</span><h2>{monthLabel}</h2><p>{monthAppointments.length ? `${monthAppointments.length} ${monthAppointments.length === 1 ? 'appointment' : 'appointments'} across ${plannedDays} ${plannedDays === 1 ? 'date' : 'dates'}` : 'A fresh page for the plans ahead'}</p></div>
          <div className="admin-calendar-controls"><button className="admin-calendar-today" onClick={goToToday}>Today</button><span className="admin-calendar-control-divider"/><button className="admin-calendar-arrow" onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft size={18}/></button><button className="admin-calendar-arrow" onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight size={18}/></button><button className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15}/><span>Refresh</span></button></div>
        </div>
        <div className="admin-calendar-weekdays" aria-hidden="true">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <span key={day}>{day}</span>)}</div>
        {loading ? <div className="admin-loading admin-calendar-loading"><LoaderCircle size={20} className="spin"/>Loading calendar…</div> : <div className="admin-calendar-grid" aria-label={`${monthLabel} calendar`}>
          {dates.map(date => {
            const key = localDateKey(date);
            const dayItems = appointmentsByDate[key] || [];
            const inMonth = date.getMonth() === visibleMonth.getMonth();
            const selected = key === selectedDate;
            return <button key={key} type="button" className={`admin-calendar-day${inMonth ? '' : ' outside'}${key === todayKey ? ' today' : ''}${selected ? ' selected' : ''}${dayItems.length ? ' has-events' : ''}`} onClick={() => { if (!inMonth) setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1)); setSelectedDate(key); }} aria-pressed={selected} aria-label={`${date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, ${dayItems.length} appointments`}>
              <span className="admin-calendar-day-number">{date.getDate()}</span>
              <span className="admin-calendar-events">{dayItems.slice(0, 2).map(item => <span key={item.id} className={`admin-calendar-event ${item.status}`}><small>{item.appointment_time ? formatTime(item.appointment_time) : 'Time TBD'}</small><strong>{coupleName(item)}</strong></span>)}{dayItems.length > 2 && <span className="admin-calendar-more">+{dayItems.length - 2} more</span>}</span>
              {dayItems.length > 0 && <span className="admin-calendar-mobile-count">{dayItems.length} {dayItems.length === 1 ? 'appointment' : 'appointments'}</span>}
            </button>;
          })}
        </div>}
        <div className="admin-calendar-legend"><span><i className="pending"/>Pending request</span><span><i className="approved"/>Approved appointment</span><span><i className="completed"/>Completed</span></div>
      </article>
      <aside className="admin-panel admin-day-panel">
        <div className="admin-day-panel-top"><span className="admin-day-panel-icon"><CalendarDays size={16}/></span><span className="admin-eyebrow">YOUR DAILY PLAN</span></div>
        <div className="admin-panel-heading"><div><h2>{selectedDateObject.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h2><span className="admin-day-subtitle">{selectedDate === todayKey ? 'Today’s schedule' : selectedDateObject.toLocaleDateString(undefined, { year: 'numeric' })}</span></div><span className="admin-day-count"><strong>{selectedAppointments.length}</strong><small>{selectedAppointments.length === 1 ? 'PLAN' : 'PLANS'}</small></span></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={18} className="spin"/>Loading appointments…</div> : selectedAppointments.length ? <div className="admin-day-list">{selectedAppointments.map(item => <article className="admin-day-appointment" key={item.id}><div className="admin-day-time"><Clock3 size={14}/><strong>{item.appointment_time ? formatTime(item.appointment_time) : 'Time to be confirmed'}</strong><Status status={item.status}/></div><h3>{coupleName(item)}</h3><p><MapPin size={13}/>{item.venue_name || 'Venue to be confirmed'}</p></article>)}</div> : <div className="admin-day-empty"><span className="admin-day-empty-art"><CalendarHeart size={24}/><i/><i/><i/></span><strong>A little room for magic</strong><p>No appointments are planned for this day yet. Select another date or review incoming requests.</p></div>}
        <Link className="admin-calendar-manage" to="/appointments">Manage appointment requests <ArrowRight size={15}/></Link>
      </aside>
    </section>
  </main>;
}

function localDateKey(date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; }
function parseLocalDate(value) { const [year, month, day] = value.split('-').map(Number); return new Date(year, month - 1, day); }
export function AdminReportsPage() {
  const { appointments, loading, error, refresh } = useAppointments();
  const [chartMetric, setChartMetric] = useState('requests');
  const [chartMonths, setChartMonths] = useState(6);
  const statusNames = ['pending', 'approved', 'completed', 'rejected', 'cancelled'];
  const statusCounts = Object.fromEntries(statusNames.map(status => [status, appointments.filter(item => item.status === status).length]));
  const approvedTotal = statusCounts.approved + statusCounts.completed;
  const approvalRate = appointments.length ? Math.round((approvedTotal / appointments.length) * 100) : 0;
  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const thisMonth = appointments.filter(item => ['pending', 'approved', 'completed'].includes(item.status) && item.appointment_date?.startsWith(currentMonthKey)).length;
  const monthly = Array.from({ length: chartMonths }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (chartMonths - 1 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const count = appointments.filter(item => chartMetric === 'requests'
      ? (item.created_at || item.appointment_date || '').startsWith(key)
      : ['pending', 'approved', 'completed'].includes(item.status) && item.appointment_date?.startsWith(key)).length;
    return { label: date.toLocaleDateString(undefined, { month: 'short' }), key, count };
  });
  const maxCount = Math.max(...monthly.map(item => item.count), 1);
  const chartTitle = chartMetric === 'requests' ? 'Requests submitted' : 'Appointments scheduled';
  const exportReport = () => downloadReportCsv({ appointments, statusCounts, thisMonth, monthly, chartTitle });

  return <main className="admin-content">
    <PageIntro eyebrow="PERFORMANCE OVERVIEW" title="Reports" copy="Track request volume and appointment outcomes across Foreverly." icon={BarChart3}/>
    {error && <div className="admin-inline-error" role="alert">{error} <button onClick={refresh}>Try again</button></div>}
    <div className="admin-section-title admin-report-heading"><div><span className="admin-eyebrow">YOUR BUSINESS AT A GLANCE</span><h2>Appointment insights</h2></div><div className="admin-report-actions"><button className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15}/> Refresh</button><button className="admin-report-export" onClick={exportReport} disabled={loading || !appointments.length}><Download size={15}/> Export CSV</button></div></div>
    <section className="admin-stat-grid admin-report-stats" aria-label="Appointment report summary">
      <AdminStat icon={CalendarHeart} label="Total requests" value={loading ? '—' : appointments.length} detail="All client submissions"/>
      <AdminStat icon={CalendarClock} label="Scheduled this month" value={loading ? '—' : thisMonth} detail={`${new Date().toLocaleDateString(undefined, { month: 'long' })} appointment dates`} tone="gold"/>
      <AdminStat icon={CheckCircle2} label="Approved or completed" value={loading ? '—' : approvedTotal} detail={`${approvalRate}% of all requests`} tone="green"/>
      <AdminStat icon={Clock3} label="Awaiting review" value={loading ? '—' : statusCounts.pending} detail="Pending client requests" tone="neutral"/>
    </section>
    <section className="admin-report-grid">
      <article className="admin-panel admin-report-chart"><div className="admin-report-chart-heading"><div><span className="admin-eyebrow">REQUEST ACTIVITY</span><h2>{chartTitle}</h2><p>Monthly totals based on {chartMetric === 'requests' ? 'when clients submitted their request' : 'the appointment date they selected'}.</p></div><div className="admin-report-filters"><label><span>Measure</span><select value={chartMetric} onChange={event => setChartMetric(event.target.value)}><option value="requests">Requests submitted</option><option value="appointments">Appointment dates</option></select></label><label><span>Period</span><select value={chartMonths} onChange={event => setChartMonths(Number(event.target.value))}><option value={6}>6 months</option><option value={12}>12 months</option></select></label></div></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading report…</div> : <><div className="admin-chart-summary"><span><i className="admin-chart-legend-dot"/>{chartTitle}</span><strong>{monthly.reduce((sum, item) => sum + item.count, 0)} total in this period</strong></div><div className="admin-chart-viewport"><div className="admin-bars" style={{ '--admin-bars-count': monthly.length }} role="img" aria-label={`${chartTitle} by month for the last ${chartMonths} months`}>{monthly.map(item => <div className="admin-bar-column" key={item.key}><strong>{item.count}</strong><div className="admin-bar-track"><span style={{ height: `${item.count ? Math.max((item.count / maxCount) * 100, 7) : 0}%` }}>{item.count > 0 && <i/>}</span></div><small>{item.label}</small></div>)}</div>{monthly.every(item => item.count === 0) && <div className="admin-chart-empty"><BarChart3 size={18}/><span>No activity in this period yet</span></div>}</div></>}
      </article>
      <article className="admin-panel admin-report-status"><div className="admin-panel-heading"><div><span className="admin-eyebrow">BOOKING PIPELINE</span><h2>Request status</h2></div></div>
        {loading ? <div className="admin-loading"><LoaderCircle size={20} className="spin"/>Loading report…</div> : <div className="admin-status-breakdown">{statusNames.map(status => { const share = appointments.length ? Math.round(statusCounts[status] / appointments.length * 100) : 0; return <div className="admin-status-row" key={status}><div className="admin-status-label"><span><i className={`admin-status-dot ${status}`}/>{status[0].toUpperCase() + status.slice(1)}</span><strong>{statusCounts[status]}</strong></div><div className="admin-status-meter" aria-label={`${share}% of requests`}><span className={status} style={{ width: `${share}%` }}/></div></div>; })}</div>}
      </article>
    </section>
    {!loading && !appointments.length && !error && <div className="admin-report-note"><BarChart3 size={16}/> Reports will fill in as clients submit appointment requests.</div>}
  </main>;
}

function downloadReportCsv({ appointments, statusCounts, thisMonth, monthly, chartTitle }) {
  const rows = [
    ['Foreverly appointment report'],
    ['Generated', new Date().toLocaleString()],
    [],
    ['Summary', 'Count'],
    ['Total requests', appointments.length],
    ['Appointments scheduled this month', thisMonth],
    ['Pending', statusCounts.pending],
    ['Approved', statusCounts.approved],
    ['Completed', statusCounts.completed],
    ['Rejected', statusCounts.rejected],
    ['Cancelled', statusCounts.cancelled],
    [],
    [chartTitle],
    ['Month', 'Count'],
    ...monthly.map(item => [item.key, item.count]),
  ];
  const csv = rows.map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  const blobUrl = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = `foreverly-report-${localDateKey(new Date())}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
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
