import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fallbackCatalog } from '../data/catalog';
import { apiRequest } from '../lib/api';

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [catalogs, setCatalogs] = useState(fallbackCatalog);
  const [connection, setConnection] = useState('checking');

  const refresh = useCallback(async ({ signal } = {}) => {
    try {
      const payload = await apiRequest('/bootstrap', { signal });
      if (!signal?.aborted && payload.catalogs) {
        setCatalogs(payload.catalogs);
        setConnection('online');
      }
    } catch {
      if (!signal?.aborted) setConnection('offline');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    refresh({ signal: controller.signal });
    return () => controller.abort();
  }, [refresh]);

  return <CatalogContext.Provider value={{ catalogs, connection, refresh }}>
    {children}
  </CatalogContext.Provider>;
}

export function useCatalog(type) {
  const { catalogs } = useContext(CatalogContext);
  return catalogs[type] || [];
}

export function useCatalogContext() {
  return useContext(CatalogContext);
}