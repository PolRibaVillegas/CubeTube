import './App.css';
import { useEffect, useState } from 'react';
import { VideoDetail } from './components/VideoDetail/VideoDetail';
import { ChannelPage } from './components/ChannelPage/ChannelPage';
import type { Video } from './types/video';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import type { User } from './types/channel';
import { checkAuth, logout, setAuthenticatedUser, useAuthStore } from './store/useAuthStore';
import { Header } from './components/Header/Header';
import { BrandLogo } from './components/BrandLogo';
import { VideoAnalytics } from './pages/VideoAnalytics';
import { getEnv } from './utils/Env';
import { normalizeVideo } from './store/useVideoStore';
import type { BackendVideo } from './store/useVideoStore';

function getChannelUserId(pathname: string): string | null {
  const match = pathname.match(/^\/(?:channel|user)\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getAnalyticsVideoId(pathname: string): string | null {
  const match = pathname.match(/^\/watch\/([^/]+)\/analytics$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getWatchVideoId(pathname: string): string | null {
  const match = pathname.match(/^\/watch\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [analyticsVideoId, setAnalyticsVideoId] = useState<string | null>(() =>
    getAnalyticsVideoId(window.location.pathname)
  );
  const [watchVideoId, setWatchVideoId] = useState<string | null>(() => getWatchVideoId(window.location.pathname));
  const [directVideo, setDirectVideo] = useState<Video | null>(null);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [videoLoadError, setVideoLoadError] = useState<string | null>(null);
  const [channelUserId, setChannelUserId] = useState<string | null>(() => getChannelUserId(window.location.pathname));
  const [isAuthRoute, setIsAuthRoute] = useState(() => window.location.pathname === '/auth');
  const auth = useAuthStore();
  const activeChannelUserId =
    channelUserId ?? (window.location.pathname === '/channel' ? (auth.user?.user_id ?? null) : null);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setSelectedVideo(null);
      setAnalyticsVideoId(getAnalyticsVideoId(path));
      setWatchVideoId(getWatchVideoId(path));
      setChannelUserId(getChannelUserId(path));
      setIsAuthRoute(path === '/auth');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    setVideoLoadError(null);
    setIsVideoLoading(Boolean(watchVideoId));
    if (!watchVideoId) {
      setDirectVideo(null);
      setIsVideoLoading(false);
      return;
    }
    let active = true;
    const controller = new AbortController();
    setDirectVideo(null);

    const loadVideo = async () => {
      try {
        const response = await fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(watchVideoId)}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) throw new Error('No se ha podido cargar el vídeo.');
        const video: BackendVideo = await response.json();
        if (active) setDirectVideo(normalizeVideo(video));
      } catch (error: unknown) {
        if (error instanceof Error && error.name === 'AbortError') return;
        if (active) {
          setDirectVideo(null);
          setVideoLoadError(error instanceof Error ? error.message : 'No se ha podido cargar el vídeo.');
        }
      } finally {
        if (active) setIsVideoLoading(false);
      }
    };

    void loadVideo();
    return () => {
      active = false;
      controller.abort();
    };
  }, [watchVideoId]);

  const selectVideo = (video: Video) => {
    window.history.pushState({}, '', `/watch/${encodeURIComponent(video.id)}`);
    setSelectedVideo(video);
    setWatchVideoId(null);
    setAnalyticsVideoId(null);
    setChannelUserId(null);
  };

  const viewStatistics = (video: Video) => {
    window.history.pushState({}, '', `/watch/${encodeURIComponent(video.id)}/analytics`);
    setSelectedVideo(null);
    setAnalyticsVideoId(video.id);
    setChannelUserId(null);
    setWatchVideoId(null);
  };

  const goHome = () => {
    window.history.pushState({}, '', '/');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setChannelUserId(null);
    setWatchVideoId(null);
    setIsAuthRoute(false);
  };

  const goAuth = () => {
    window.history.pushState({}, '', '/auth');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setWatchVideoId(null);
    setChannelUserId(null);
    setIsAuthRoute(true);
  };

  const handleAuthenticated = (user: User) => {
    setAuthenticatedUser(user);
    void checkAuth();
    window.history.pushState({}, '', '/');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setWatchVideoId(null);
    setIsAuthRoute(false);
    setChannelUserId(null);
  };

  const goMyChannel = () => {
    window.history.pushState({}, '', '/channel');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setWatchVideoId(null);
    setIsAuthRoute(false);
    setChannelUserId(auth.user?.user_id ?? null);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      goHome();
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        {window.location.pathname !== '/' && <BrandLogo />}
        <Header
          user={auth.user}
          onLogin={goAuth}
          onLogout={() => void handleLogout()}
          onMyChannel={goMyChannel}
        />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} onViewStatistics={viewStatistics} />
        ) : watchVideoId ? (
          directVideo ? (
            <VideoDetail video={directVideo} onBack={goHome} onViewStatistics={viewStatistics} />
          ) : videoLoadError ? (
            <p role="alert">{videoLoadError}</p>
          ) : (
            isVideoLoading && <p role="status">Cargando vídeo...</p>
          )
        ) : analyticsVideoId ? (
          <VideoAnalytics videoId={analyticsVideoId} onBack={goHome} />
        ) : isAuthRoute ? (
          <Auth onAuthenticated={handleAuthenticated} onBack={goHome} />
        ) : activeChannelUserId ? (
          <ChannelPage userId={activeChannelUserId} onVideoSelect={selectVideo} onBack={goHome} />
        ) : (
          <Home onVideoSelect={selectVideo} />
        )}
      </header>
    </div>
  );
}

export default App;
