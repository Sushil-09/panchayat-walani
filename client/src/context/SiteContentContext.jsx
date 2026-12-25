import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { publicApi } from '../api/publicApi.js';
import { useLanguage } from './LanguageContext.jsx';

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const { setSiteVillageName } = useLanguage();
  const [siteContent, setSiteContent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (siteContent?.villageName) {
      setSiteVillageName(siteContent.villageName);
    }
  }, [siteContent?.villageName, setSiteVillageName]);

  const refreshSiteContent = useCallback(async () => {
    try {
      const res = await publicApi.getSiteContent();
      setSiteContent(res.siteContent || null);
    } catch {
      // Keep graceful UI fallbacks if API is unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteContent();
  }, [refreshSiteContent]);

  const value = useMemo(
    () => ({ siteContent, setSiteContent, loading, refreshSiteContent }),
    [siteContent, loading, refreshSiteContent]
  );

  return (
    <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) throw new Error('useSiteContent must be used within SiteContentProvider');
  return ctx;
}
