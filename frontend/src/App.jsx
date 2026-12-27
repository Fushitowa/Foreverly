import { Component } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { supabaseConfigured } from './lib/supabase';
import SetupPage from './pages/SetupPage';
import AuthPage from './pages/AuthPage';
import AdminPortal from './layouts/AdminPortal';

function App() {
  return <BrowserRouter><AuthProvider><ToastProvider><AppRoot /></ToastProvider></AuthProvider></BrowserRouter>;
}

function AppRoot() {
  const { loading, user, signOut } = useAuth();
  if (!supabaseConfigured) return <SetupPage />;
  if (loading) return <main className="loading-screen"><img className="loading-brand-logo" src="/foreverly-icon.png" alt="Foreverly"/><span>Opening the admin workspace…</span></main>;
  if (!user) return <AuthPage />;
  return <AdminPortalBoundary><AdminPortal user={user} onSignOut={signOut} /></AdminPortalBoundary>;
}

class AdminPortalBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('Admin portal failed to render.', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return <main className="admin-error-screen"><img src="/foreverly-icon.png" alt="Foreverly"/><span className="admin-eyebrow">ADMIN WORKSPACE</span><h1>We couldn’t open the dashboard.</h1><p>Reload the admin portal to try again. If the issue continues, check the browser console for the component error.</p><button className="admin-error-reload" onClick={() => window.location.reload()}>Reload portal</button></main>;
  }
}

export default App;
