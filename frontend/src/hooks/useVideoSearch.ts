import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { getEnv } from '../utils/Env';
import { normalizeVideo } from '../store/useVideoStore';
import type { BackendVideo } from '../store/useVideoStore';
import type { Video } from '../types/video';

type VideoSearchState = {
  videos: Video[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  isSearchActive: boolean;
  setSearchQuery: (query: string) => void;
  submitSearch: (event: FormEvent<HTMLFormElement>) => void;
};

export function useVideoSearch(): VideoSearchState {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [searchVersion, setSearchVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadVideos = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({ query: submittedQuery });
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/search?${query}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('No se han podido buscar los vídeos.');
        const results: BackendVideo[] = await response.json();
        setVideos(results.map(normalizeVideo));
      } catch (loadError: unknown) {
        if (loadError instanceof Error && loadError.name === 'AbortError') return;
        setError(loadError instanceof Error ? loadError.message : 'No se han podido buscar los vídeos.');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    void loadVideos();
    return () => controller.abort();
  }, [searchVersion, submittedQuery]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();
    setSubmittedQuery(query);
    setIsSearchActive(query.length > 0);
    setSearchVersion((version) => version + 1);
  };

  return {
    videos,
    isLoading,
    error,
    searchQuery,
    isSearchActive,
    setSearchQuery,
    submitSearch,
  };
}
