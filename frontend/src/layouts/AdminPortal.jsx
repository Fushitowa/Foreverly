import { useEffect, useState } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BarChart3, CalendarDays, CalendarHeart, ChevronRight, Heart, LayoutDashboard, LogOut, Menu, Settings, UsersRound } from 'lucide-react';
import AppointmentsPage from '../pages/AppointmentsPage';
import { AdminDashboardPage, AdminClientsPage, AdminCalendarPage, AdminReportsPage, AdminSettingsPage } from '../pages/AdminPortalPages';
import './AdminPortal.css';

const links = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Appointments', to: '/appointments', icon: CalendarHeart },
  { label: 'Clients', to: '/clients', icon: UsersRound },
  { label: 'Calendar', to: '/calendar', icon: CalendarDays },
  { label: 'Reports', to: '/reports', icon: BarChart3 },
];
const titles = Object.fromEntries(links.map(item => [item.to, item.label]));
titles['/settings'] = 'Settings';

export default function AdminPortal({ user, onSignOut }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const pageTitle = titles[location.pathname] || 'Dashboard';
  const [theme, setTheme] = useState(() => localStorage.getItem('planner-theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('planner-theme', theme);
  }, [theme]);

  return <div className="admin-portal">
    <aside className={`admin-sidebar ${mobileOpen ? 'is-open' : ''}`}>
      <NavLink className="admin-brand" to="/" onClick={() => setMobileOpen(false)}>
        <img src="/foreverly-icon.png" alt="" />
        <span><strong>Foreverly</strong><small>ADMIN WORKSPACE</small></span>
      </NavLink>
      <div className="admin-nav-label">WORKSPACE</div>
      <nav className="admin-nav" aria-label="Admin navigation">
        {links.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMobileOpen(false)} className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}>
          <Icon size={18} strokeWidth={1.8}/><span>{label}</span>{to === '/appointments' && <ChevronRight className="admin-nav-arrow" size={14}/>}
        </NavLink>)}
      </nav>
      <div className="admin-sidebar-bottom"><Heart size={14}/><span>Thoughtful planning, beautifully managed.</span></div>
    </aside>
    {mobileOpen && <button className="admin-sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}
    <div className="admin-main">
      <header className="admin-topbar">
        <button className="admin-mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20}/></button>
        <div className="admin-page-context"><span className="admin-context-kicker">FOREVERLY</span><span className="admin-context-divider">/</span><strong>{pageTitle}</strong></div>
        <div className="admin-topbar-actions">
          <span className="admin-account" title={user.email}>{user.email}</span>
          <NavLink to="/settings" className="admin-settings-link" aria-label="Settings"><Settings size={17}/></NavLink>
          <button className="admin-signout" onClick={onSignOut}><LogOut size={15}/><span>Sign out</span></button>
        </div>
      </header>
      <Routes>
        <Route path="/" element={<AdminDashboardPage/>}/>
        <Route path="/appointments" element={<AppointmentsPage/>}/>
        <Route path="/clients" element={<AdminClientsPage/>}/>
        <Route path="/calendar" element={<AdminCalendarPage/>}/>
        <Route path="/reports" element={<AdminReportsPage/>}/>
        <Route path="/settings" element={<AdminSettingsPage user={user} theme={theme} setTheme={setTheme}/>}/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </div>
  </div>;
}
