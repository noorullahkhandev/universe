import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MessageCircle, Send } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function Discussion({ type, slug }) {
  const { user } = useAuth();
  const location = useLocation();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!slug) return undefined;
    const controller = new AbortController();
    setComments([]);
    setError('');
    apiRequest(`/comments/${type}/${slug}`, { signal: controller.signal })
      .then(({ items }) => { if (!controller.signal.aborted) setComments(items); })
      .catch((issue) => { if (!controller.signal.aborted) setError(issue.message); });
    return () => controller.abort();
  }, [type, slug]);

  const submit = async (event) => {
    event.preventDefault();
    if (text.trim().length < 3) { setError('Write at least three characters.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await apiRequest(`/comments/${type}/${slug}`, { method: 'POST', body: { text: text.trim() } });
      setNotice(response.message);
      setText('');
    } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  return <div className="discussion-block">
    <div className="discussion-heading"><MessageCircle size={20} /><div><h3>Community notes</h3><p>Share a question or observation. New comments are reviewed before they appear.</p></div></div>
    {comments.length ? <div className="discussion-list">{comments.map((item) => <article key={item.id}><span>{item.author} <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time></span><p>{item.text}</p></article>)}</div> : !error && <p className="discussion-empty">No published notes yet. Start the conversation.</p>}
    {user ? <form onSubmit={submit} className="discussion-form"><label htmlFor={`comment-${type}-${slug}`}>Add a note</label><textarea id={`comment-${type}-${slug}`} value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} rows={3} placeholder="What are you curious about?" /><button type="submit" className="button button-primary" disabled={busy}>{busy ? 'Submitting...' : 'Submit for review'} <Send size={15} /></button></form> : <Link to="/login" state={{ from: location.pathname + location.search + location.hash }} className="text-link">Sign in to join the conversation</Link>}
    {notice && <p className="action-success" role="status">{notice}</p>}
    {error && <p className="action-error" role="alert">{error}</p>}
  </div>;
}