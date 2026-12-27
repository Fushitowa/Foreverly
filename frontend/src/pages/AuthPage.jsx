import { useState } from 'react';
import { Eye, EyeOff, Heart, LoaderCircle, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { friendlyError } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { error: authError } = await signIn(email.trim(), password);
      if (authError) throw authError;
      navigate('/', { replace: true });
    } catch (err) { setError(friendlyError(err)); }
    finally { setBusy(false); }
  }

  return <main className="auth-screen"><section className="auth-card"><div className="auth-brand"><img className="auth-brand-logo" src="/foreverly-logo.png" alt="Foreverly"/></div><div className="auth-intro"><div className="eyebrow">ADMINISTRATOR ACCESS</div><h1>Welcome back.</h1><p>Sign in to review client requests and manage your appointment schedule.</p></div>
    <form className="auth-form" onSubmit={submit}><label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<div className="password-field"><input required minLength={8} type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Your password"/><button className="password-visibility" type="button" onClick={()=>setShowPassword(value=>!value)} aria-label={showPassword?'Hide password':'Show password'} aria-pressed={showPassword}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div></label>{error&&<div className="form-alert error" role="alert">{error}</div>}<button className="button button-primary auth-submit" disabled={busy}>{busy?<LoaderCircle size={16} className="spin"/>:<LogIn size={16}/>} {busy?'Please wait':'Sign in'}</button></form>
    <div className="auth-privacy"><Heart size={13}/> This workspace is restricted to its administrator.</div></section></main>;
}
