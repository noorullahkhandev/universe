import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowUpRight, Bookmark, CheckCircle2, MessageCircle, Settings2, LogOut, Trash2 } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useLibrary } from '../context/LibraryContext';
import { useCatalogContext } from '../context/CatalogContext';
import { apiRequest } from '../lib/api';
import { contentHref, contentLabel } from '../lib/content';
import { media } from '../data/media';

const tabs = [
  { id: 'library', label: 'Saved library', icon: Bookmark },
  { id: 'learning', label: 'Learning log', icon: CheckCircle2 },
  { id: 'comments', label: 'My notes', icon: MessageCircle },
  { id: 'settings', label: 'Settings', icon: Settings2 },
];

export default function Account() {
  const { user, ready, logout, updateProfile, changePassword } = useAuth();
  const { favorites, progress, busy: libraryBusy, toggleFavorite, toggleCompleted } = useLibrary();
  const { catalogs } = useCatalogContext();
  const location = useLocation();
  const [tab, setTab] = useState('library');
  const [comments, setComments] = useState([]);
  const [name, setName] = useState('');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { setName(user?.name || ''); }, [user?.name]);
  useEffect(() => {
    if (!user) return undefined;
    const controller = new AbortController();
    apiRequest('/me/comments', { signal: controller.signal })
      .then(({ items }) => { if (!controller.signal.aborted) setComments(items); })
      .catch(() => {});
    return () => controller.abort();
  }, [user]);

  if (!ready) return <div className="loading-state" role="status">Opening your explorer's log...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;

  const entry = (item) => catalogs[item.type]?.find((record) => record.id === item.slug);
  const act = async (action, success) => {
    setBusy(true); setError(''); setNotice('');
    try { await action(); setNotice(success); } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };
  const removeComment = async (id) => act(async () => {
    await apiRequest(`/me/comments/${id}`, { method: 'DELETE' });
    setComments((current) => current.filter((item) => String(item._id) !== id));
  }, 'Note removed.');

  return <>
    <PageHeader eyebrow="YOUR PERSONAL UNIVERSE" title="Explorer's log." description={`Welcome back, ${user.name}. Your discoveries have a place to live.`} image={media.hero} imagePosition="70% center" breadcrumb="My account" className="account-page-hero" />
    <section className="section-space account-section"><div className="container account-layout"><aside className="account-sidebar"><span className="small-label">YOUR ACCOUNT</span><h2>{user.name}</h2><p>{user.email}</p><div className="account-nav" role="tablist" aria-label="Account sections">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? 'active' : ''} onClick={() => { setTab(id); setError(''); setNotice(''); }}><Icon size={17} /> {label}</button>)}</div>{user.role === 'admin' && <Link to="/admin" className="text-link account-admin-link">Open admin studio <ArrowUpRight size={16} /></Link>}<button type="button" className="account-logout" onClick={() => act(logout, 'Signed out.') }><LogOut size={16} /> Sign out</button></aside>
      <div className="account-main" role="tabpanel"><div className="account-main-heading"><span className="eyebrow"><span className="eyebrow-line" /> {tabs.find((item) => item.id === tab)?.label.toUpperCase()}</span><h2>{tab === 'library' ? 'Your saved universe' : tab === 'learning' ? 'Keep learning' : tab === 'comments' ? 'Your conversations' : 'Account settings'}</h2><p>{tab === 'library' ? 'Worlds and ideas you want to come back to.' : tab === 'learning' ? 'A record of topics you have explored.' : tab === 'comments' ? 'Notes you have shared with the UNIVERSE community.' : 'Keep your explorer account up to date.'}</p></div>
        {tab === 'library' && (favorites.length ? <div className="account-list">{favorites.map((item) => <div className="account-list-row" key={`${item.type}-${item.slug}`}><div><span className="small-label">{contentLabel(item.type)}</span><h3><Link to={contentHref(item.type, item.slug)}>{entry(item)?.name || entry(item)?.title || item.slug} <ArrowUpRight size={16} /></Link></h3></div><button type="button" aria-label={`Remove ${item.slug} from library`} onClick={() => act(() => toggleFavorite(item.type, item.slug), 'Removed from library.')} disabled={busy}><Trash2 size={17} /></button></div>)}</div> : <EmptyState title="Your library is ready" description="Save a planet, mission, moon, or other topic to find it here." action={<Link to="/planets" className="button button-primary">Explore planets <ArrowUpRight size={16} /></Link>} />)}
        {tab === 'learning' && (progress.filter((item) => item.completed).length ? <div className="account-list">{progress.filter((item) => item.completed).map((item) => <div className="account-list-row" key={`${item.type}-${item.slug}`}><div><span className="small-label">{contentLabel(item.type)} / LEARNED</span><h3><Link to={contentHref(item.type, item.slug)}>{entry(item)?.name || entry(item)?.title || item.slug} <ArrowUpRight size={16} /></Link></h3></div><button type="button" aria-label={`Unmark ${item.slug} as learned`} onClick={() => act(() => toggleCompleted(item.type, item.slug), 'Learning status updated.')} disabled={busy}><CheckCircle2 size={18} /></button></div>)}</div> : <EmptyState title="A journey begins with one question" description="Mark a topic as learned and it will appear here." action={<Link to="/solar-system" className="button button-primary">Explore the solar system <ArrowUpRight size={16} /></Link>} />)}
        {tab === 'comments' && (comments.length ? <div className="account-list">{comments.map((item) => <div className="account-comment" key={item._id}><div className="account-comment-head"><span className="small-label">{contentLabel(item.type)} / {item.slug}</span><span className={`status-label status-${item.status}`}>{item.status}</span></div><p>{item.text}</p><div><Link to={contentHref(item.type, item.slug)} className="text-link">View topic <ArrowUpRight size={15} /></Link><button type="button" onClick={() => removeComment(String(item._id))} disabled={busy}>Delete note</button></div></div>)}</div> : <EmptyState title="No notes yet" description="Join a discussion on any planet or mission to start your conversation." />)}
        {tab === 'settings' && <div className="account-settings"><form onSubmit={(event) => { event.preventDefault(); act(() => updateProfile({ name: name.trim() }), 'Profile updated.'); }}><h3>Profile</h3><div className="form-field"><label htmlFor="profile-name">Display name</label><input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required /></div><div className="form-field"><label>Email address</label><input value={user.email} readOnly aria-label="Email address (read only)" /></div><button type="submit" className="button button-primary" disabled={busy}>Save profile</button></form><form onSubmit={(event) => { event.preventDefault(); act(async () => { await changePassword(passwords); setPasswords({ currentPassword: '', newPassword: '' }); }, 'Password updated. Other sessions have been signed out.'); }}><h3>Change password</h3><div className="form-field"><label htmlFor="current-password">Current password</label><input id="current-password" type="password" autoComplete="current-password" required value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} /></div><div className="form-field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={10} required value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} placeholder="At least 10 characters" /></div><button type="submit" className="button button-outline" disabled={busy}>Update password</button></form></div>}
        {libraryBusy && <p className="account-sync-note">Syncing your library...</p>}
        {notice && <p className="action-success" role="status">{notice}</p>}
        {error && <p className="action-error" role="alert">{error}</p>}
      </div></div></section>
  </>;
}