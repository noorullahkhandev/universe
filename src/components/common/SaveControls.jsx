import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLibrary } from '../../context/LibraryContext';

export default function SaveControls({ type, slug }) {
  const { user } = useAuth();
  const { isFavorite, isCompleted, toggleFavorite, toggleCompleted } = useLibrary();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!user) return <div className="save-controls"><Link to="/login" state={{ from: location.pathname + location.search + location.hash }} className="save-signin">Sign in to save and track your learning</Link></div>;

  const save = async (action) => {
    setBusy(true);
    setError('');
    try { await action(type, slug); } catch (issue) { setError(issue.message); }
    finally { setBusy(false); }
  };

  const saved = isFavorite(type, slug);
  const completed = isCompleted(type, slug);
  return <div className="save-controls">
    <div className="save-control-actions">
      <button type="button" aria-pressed={saved} disabled={busy} onClick={() => save(toggleFavorite)} className={saved ? 'active' : ''}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Saved to library' : 'Save to library'}</button>
      <button type="button" aria-pressed={completed} disabled={busy} onClick={() => save(toggleCompleted)} className={completed ? 'active' : ''}><CheckCircle2 size={16} /> {completed ? 'Learned' : 'Mark as learned'}</button>
    </div>
    {error && <p className="action-error" role="alert">{error}</p>}
  </div>;
}