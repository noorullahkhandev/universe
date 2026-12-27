import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, LockKeyhole, Orbit } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import { useAuth } from '../context/AuthContext';
import { media } from '../data/media';

export default function Auth({ mode = 'login' }) {
  const { user, ready, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isRegister = mode === 'register';

  if (!ready) return <div className="loading-state" role="status">Checking your session...</div>;
  if (user) return <Navigate to="/account" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      if (isRegister) await register(values);
      else await login({ email: values.email, password: values.password });
      const from = location.state?.from;
      navigate(typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/account', { replace: true });
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  return <>
    <PageHeader eyebrow="YOUR JOURNEY, YOUR UNIVERSE" title={isRegister ? 'Join UNIVERSE.' : 'Welcome back.'} description={isRegister ? 'Create a free account to keep a personal collection of cosmic discoveries.' : 'Sign in to return to your saved worlds and learning journey.'} image={media.hero} imagePosition="70% center" breadcrumb={isRegister ? 'Register' : 'Sign in'} className="account-page-hero" />
    <section className="section-space account-auth-section"><div className="container auth-layout"><div className="auth-intro"><span className="eyebrow"><span className="eyebrow-line" /> THE EXPLORER'S LOG</span><h2>Make the universe your own.</h2><p>Save your favorite worlds, track what you have learned, and join thoughtful conversations about the cosmos.</p><div className="auth-capabilities"><span><Orbit size={17} /> Personal library</span><span><LockKeyhole size={17} /> Private account</span></div></div><form className="auth-form" onSubmit={submit}><span className="small-label">{isRegister ? 'CREATE AN ACCOUNT' : 'ACCESS YOUR ACCOUNT'}</span><h3>{isRegister ? 'Begin your journey' : 'Sign in to UNIVERSE'}</h3>{isRegister && <div className="form-field"><label htmlFor="auth-name">Your name</label><input id="auth-name" type="text" autoComplete="name" minLength={2} maxLength={80} required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder="Your name" /></div>}<div className="form-field"><label htmlFor="auth-email">Email address</label><input id="auth-email" type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@example.com" /></div><div className="form-field"><label htmlFor="auth-password">Password</label><input id="auth-password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={isRegister ? 10 : 1} required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder={isRegister ? 'At least 10 characters' : 'Your password'} /></div>{error && <p className="action-error" role="alert">{error}</p>}<button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'} <ArrowUpRight size={16} /></button><p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to UNIVERSE?'} <Link to={isRegister ? '/login' : '/register'} state={location.state}>{isRegister ? 'Sign in' : 'Create an account'}</Link></p></form></div></section>
  </>;
}