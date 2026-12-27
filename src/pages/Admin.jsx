import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowUpRight, Plus, Save, Trash2, ShieldCheck } from 'lucide-react';
import PageHeader from '../components/layout/PageHeader';
import EmptyState from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useCatalogContext } from '../context/CatalogContext';
import { fallbackCatalog, catalogTypes } from '../data/catalog';
import { contentHref, contentLabel } from '../lib/content';
import { apiRequest } from '../lib/api';
import { media } from '../data/media';

const sections = [
  ['overview', 'Overview'], ['content', 'Content library'],
  ['comments', 'Comment review'], ['messages', 'Inbox'],
];

function prepareEditor(item) {
  if (!item) return '';
  const { _id, published, ...data } = item;
  return JSON.stringify(data, null, 2);
}

export default function Admin() {
  const { user, ready } = useAuth();
  const { refresh } = useCatalogContext();
  const location = useLocation();
  const [section, setSection] = useState('overview');
  const [type, setType] = useState('planets');
  const [items, setItems] = useState([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [creating, setCreating] = useState(false);
  const [editor, setEditor] = useState('');
  const [published, setPublished] = useState(true);
  const [stats, setStats] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentFilter, setCommentFilter] = useState('pending');
  const [messages, setMessages] = useState([]);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadOverview = useCallback(async () => {
    const [numbers, review, inbox] = await Promise.all([
      apiRequest('/admin/stats'), apiRequest(`/admin/comments?status=${commentFilter}`), apiRequest('/admin/messages'),
    ]);
    setStats(numbers); setComments(review.items); setMessages(inbox.items);
  }, [commentFilter]);

  const loadContent = useCallback(async () => {
    const response = await apiRequest(`/admin/content/${type}`);
    setItems(response.items);
    return response.items;
  }, [type]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    loadOverview().catch((issue) => setError(issue.message));
  }, [user?.role, loadOverview]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    apiRequest(`/admin/content/${type}`).then(({ items: loaded }) => {
      if (!active) return;
      setItems(loaded);
      setCreating(false);
      setSelectedSlug('');
      setEditor('');
    }).catch((issue) => { if (active) setError(issue.message); });
    return () => { active = false; };
  }, [type, user?.role]);

  if (!ready) return <div className="loading-state" role="status">Checking admin access...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (user.role !== 'admin') return <div className="not-found-page"><div className="container"><ShieldCheck size={37} color="var(--accent)" /><h1 className="admin-denied-title">Access restricted.</h1><p>The UNIVERSE admin studio is only available to administrators.</p><Link to="/account" className="text-link">Return to your account <ArrowUpRight size={16} /></Link></div></div>;

  const selectItem = (item) => {
    setCreating(false); setSelectedSlug(item.id); setEditor(prepareEditor(item));
    setPublished(item.published); setError(''); setNotice('');
  };

  const newItem = () => {
    const template = structuredClone(fallbackCatalog[type]?.[0] || { name: 'New topic', description: 'Write a useful explanation.' });
    template.id = `new-${type.replace(/s$/, '')}`;
    if (template.name) template.name = 'New topic';
    if (template.title) template.title = 'New topic';
    setCreating(true); setSelectedSlug(''); setPublished(false);
    setEditor(JSON.stringify(template, null, 2)); setError(''); setNotice('Replace the template facts before publishing.');
  };

  const save = async () => {
    setError(''); setNotice(''); setBusy(true);
    try {
      const data = JSON.parse(editor);
      if (Array.isArray(data) || !data || typeof data !== 'object') throw new Error('Content must be a JSON object.');
      const url = creating ? `/admin/content/${type}` : `/admin/content/${type}/${selectedSlug}`;
      const result = await apiRequest(url, { method: creating ? 'POST' : 'PUT', body: { data, published } });
      const updated = await loadContent();
      const record = updated.find((item) => item.id === result.item.id) || result.item;
      selectItem(record);
      await refresh();
      setNotice(creating ? 'Topic created.' : 'Changes saved.');
      await loadOverview();
    } catch (issue) { setError(issue instanceof SyntaxError ? 'The content JSON is not valid.' : issue.message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    if (!selectedSlug || !window.confirm(`Permanently delete ${selectedSlug} and its comments, favorites, and progress?`)) return;
    setBusy(true); setError('');
    try {
      await apiRequest(`/admin/content/${type}/${selectedSlug}`, { method: 'DELETE' });
      await loadContent(); await refresh(); await loadOverview();
      setSelectedSlug(''); setEditor(''); setNotice('Topic deleted.');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  const moderate = async (id, status) => {
    setBusy(true); setError('');
    try {
      await apiRequest(`/admin/comments/${id}`, { method: 'PATCH', body: { status } });
      await loadOverview(); setNotice(`Comment ${status}.`);
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  const removeComment = async (id) => {
    if (!window.confirm('Permanently remove this community note?')) return;
    setBusy(true); setError('');
    try {
      await apiRequest(`/admin/comments/${id}`, { method: 'DELETE' });
      await loadOverview(); setNotice('Comment removed.');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  const updateMessage = async (id, status) => {
    setBusy(true); setError('');
    try {
      await apiRequest(`/admin/messages/${id}`, { method: 'PATCH', body: { status } });
      await loadOverview(); setNotice('Inbox updated.');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  const removeMessage = async (id) => {
    if (!window.confirm('Permanently delete this contact message?')) return;
    setBusy(true); setError('');
    try {
      await apiRequest(`/admin/messages/${id}`, { method: 'DELETE' });
      await loadOverview(); setNotice('Message deleted.');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  return <>
    <PageHeader eyebrow="CURATE THE UNIVERSE" title="Admin studio." description="Manage educational content, review community notes, and respond to incoming ideas." image={media.galaxy} imagePosition="68% center" breadcrumb="Admin" className="account-page-hero" />
    <section className="section-space admin-section"><div className="container"><div className="admin-tabs" role="tablist" aria-label="Admin sections">{sections.map(([id, label]) => <button key={id} role="tab" aria-selected={section === id} type="button" className={section === id ? 'active' : ''} onClick={() => { setSection(id); setError(''); setNotice(''); }}>{label}{id === 'comments' && stats?.pendingComments ? <span>{stats.pendingComments}</span> : null}{id === 'messages' && stats?.unreadMessages ? <span>{stats.unreadMessages}</span> : null}</button>)}</div>
      {section === 'overview' && <div className="admin-overview"><div><span className="eyebrow"><span className="eyebrow-line" /> UNIVERSE AT A GLANCE</span><h2>A living library of the universe.</h2><p>Changes to published content appear across the explorer after refresh. New comments require approval before they become public.</p></div><div className="admin-metrics">{[['Topics', stats?.topics], ['Explorers', stats?.users], ['Saved items', stats?.favorites], ['Lessons learned', stats?.lessons], ['Pending notes', stats?.pendingComments], ['Unread messages', stats?.unreadMessages]].map(([label, value]) => <div key={label}><strong>{value ?? '-'}</strong><span>{label}</span></div>)}</div></div>}
      {section === 'content' && <div className="admin-content-layout"><div className="admin-content-list"><div className="admin-list-top"><span className="small-label">CONTENT / {items.length} ITEMS</span><button type="button" onClick={newItem} className="text-link"><Plus size={16} /> New topic</button></div><label className="admin-select-label" htmlFor="admin-content-type">Collection</label><select id="admin-content-type" value={type} onChange={(event) => setType(event.target.value)}>{catalogTypes.map((value) => <option value={value} key={value}>{contentLabel(value)}</option>)}</select><div className="admin-content-items">{items.length ? items.map((item) => <button type="button" key={item.id} className={selectedSlug === item.id && !creating ? 'active' : ''} onClick={() => selectItem(item)}><strong>{item.name || item.title}</strong><span>{item.published ? 'Published' : 'Draft'} / {item.id}</span></button>) : <EmptyState title="No topics yet" description="Create the first entry in this collection." />}</div></div><div className="admin-editor">{editor ? <><div className="admin-editor-heading"><div><span className="small-label">{creating ? 'NEW CONTENT' : `EDIT / ${selectedSlug}`}</span><h2>{creating ? 'Create a topic' : 'Edit this topic'}</h2></div>{!creating && <Link to={contentHref(type, selectedSlug)} className="text-link">View page <ArrowUpRight size={16} /></Link>}</div><p>Edit the structured data below. Required fields depend on the collection. The ID cannot be changed after creation.</p><label htmlFor="admin-json">Content JSON</label><textarea id="admin-json" className="admin-json" spellCheck={false} value={editor} onChange={(event) => setEditor(event.target.value)} aria-label="Content JSON editor" /><label className="admin-publish"><input type="checkbox" checked={published} onChange={(event) => setPublished(event.target.checked)} /> Publish this entry</label><div className="admin-editor-actions"><button type="button" className="button button-primary" onClick={save} disabled={busy}><Save size={16} /> {busy ? 'Saving...' : 'Save changes'}</button>{!creating && <button type="button" className="admin-delete" onClick={remove} disabled={busy}><Trash2 size={16} /> Delete topic</button>}</div></> : <EmptyState title="Choose a topic to edit" description="Select a record on the left, or start a new one." />}</div></div>}
      {section === 'comments' && <div className="admin-review"><div className="admin-section-heading"><span className="eyebrow"><span className="eyebrow-line" /> COMMUNITY MODERATION</span><h2>Review community notes</h2><div className="admin-review-filters" role="group" aria-label="Comment status">{['pending', 'approved', 'rejected'].map((status) => <button type="button" key={status} className={commentFilter === status ? 'active' : ''} onClick={() => setCommentFilter(status)} aria-pressed={commentFilter === status}>{status}</button>)}</div></div>{comments.length ? comments.map((item) => <article key={item._id} className="admin-review-item"><div><span className="small-label">{contentLabel(item.type)} / {item.slug}</span><h3>{item.user?.name || 'Explorer'} <small>{item.user?.email}</small></h3><p>{item.text}</p></div><div className="admin-review-actions">{item.status !== 'approved' && <button type="button" className="button button-primary" disabled={busy} onClick={() => moderate(item._id, 'approved')}>Approve</button>}{item.status !== 'rejected' && <button type="button" className="button button-outline" disabled={busy} onClick={() => moderate(item._id, 'rejected')}>Reject</button>}<button type="button" className="admin-delete" disabled={busy} onClick={() => removeComment(item._id)}><Trash2 size={15} /> Delete</button></div></article>) : <EmptyState title="All caught up" description={`There are no ${commentFilter} notes to review.`} />}</div>}
      {section === 'messages' && <div className="admin-review"><div className="admin-section-heading"><span className="eyebrow"><span className="eyebrow-line" /> CONTACT INBOX</span><h2>Messages from explorers</h2></div>{messages.length ? messages.map((item) => <article key={item._id} className="admin-review-item"><div><span className={`status-label status-${item.status}`}>{item.status}</span><h3>{item.subject} <small>from {item.name} / {item.email}</small></h3><p>{item.message}</p><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString()}</time></div><div className="admin-review-actions">{item.status === 'unread' && <button type="button" className="button button-outline" disabled={busy} onClick={() => updateMessage(item._id, 'read')}>Mark read</button>}{item.status !== 'resolved' && <button type="button" className="button button-primary" disabled={busy} onClick={() => updateMessage(item._id, 'resolved')}>Resolve</button>}<button type="button" className="admin-delete" disabled={busy} onClick={() => removeMessage(item._id)}><Trash2 size={15} /> Delete</button></div></article>) : <EmptyState title="Inbox clear" description="New contact messages will appear here." />}</div>}
      {notice && <p className="action-success" role="status">{notice}</p>}
      {error && <p className="action-error" role="alert">{error}</p>}
    </div></section>
  </>;
}