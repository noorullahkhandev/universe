import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../lib/api';

const LibraryContext = createContext(null);

export function LibraryProvider({ children }) {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [progress, setProgress] = useState([]);
  const [busy, setBusy] = useState(false);

  const refreshLibrary = useCallback(async ({ signal } = {}) => {
    if (!user) return;
    setBusy(true);
    try {
      const [saved, learning] = await Promise.all([
        apiRequest('/me/favorites', { signal }), apiRequest('/me/progress', { signal }),
      ]);
      if (!signal?.aborted) {
        setFavorites(saved.items);
        setProgress(learning.items);
      }
    } finally {
      if (!signal?.aborted) setBusy(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) { setFavorites([]); setProgress([]); setBusy(false); return undefined; }
    const controller = new AbortController();
    refreshLibrary({ signal: controller.signal }).catch(() => {});
    return () => controller.abort();
  }, [user, refreshLibrary]);

  const isFavorite = (type, slug) => favorites.some((item) => item.type === type && item.slug === slug);
  const isCompleted = (type, slug) => progress.some((item) => item.type === type && item.slug === slug && item.completed);

  const toggleFavorite = async (type, slug) => {
    if (isFavorite(type, slug)) {
      await apiRequest(`/me/favorites/${type}/${slug}`, { method: 'DELETE' });
      setFavorites((current) => current.filter((item) => item.type !== type || item.slug !== slug));
    } else {
      await apiRequest('/me/favorites', { method: 'POST', body: { type, slug } });
      setFavorites((current) => current.some((item) => item.type === type && item.slug === slug)
        ? current : [{ type, slug, createdAt: new Date().toISOString() }, ...current]);
    }
  };

  const toggleCompleted = async (type, slug) => {
    const completed = !isCompleted(type, slug);
    const { item } = await apiRequest('/me/progress', { method: 'PUT', body: { type, slug, completed } });
    setProgress((current) => [item, ...current.filter((entry) => entry.type !== type || entry.slug !== slug)]);
  };

  return <LibraryContext.Provider value={{ favorites, progress, busy, refreshLibrary, isFavorite, isCompleted, toggleFavorite, toggleCompleted }}>
    {children}
  </LibraryContext.Provider>;
}

export function useLibrary() {
  return useContext(LibraryContext);
}