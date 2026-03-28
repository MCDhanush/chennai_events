import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { contentApi } from '../services/api';
import type { ContentMap } from '../types';

interface ContentContextType {
  content: ContentMap;
  loading: boolean;
  get: (key: string, fallback?: string) => string;
  refetch: () => void;
}

const ContentContext = createContext<ContentContextType | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [content, setContent] = useState<ContentMap>({});
  const [loading, setLoading] = useState(true);

  const fetchContent = useCallback(async () => {
    try {
      const data = await contentApi.getAll();
      setContent(data ?? {});
    } catch {
      // Use defaults if content API fails
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const get = useCallback(
    (key: string, fallback = '') => {
      return content?.[key]?.value ?? fallback;
    },
    [content]
  );

  return (
    <ContentContext.Provider value={{ content, loading, get, refetch: fetchContent }}>
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = (): ContentContextType => {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
};
