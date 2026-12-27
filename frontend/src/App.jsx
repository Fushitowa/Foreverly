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
  return <AdminPortal user={user} onSignOut={signOut} />;
}

export default App;
