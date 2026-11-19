import './App.css';
import { useEffect, useState } from 'react';
import { VideoDetail } from './components/VideoDetail/VideoDetail';
import { ChannelPage } from './components/ChannelPage/ChannelPage';
import type { Video } from './types/video';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import type { User } from './types/channel';
import { checkAuth, logout, setAuthenticatedUser, setChannel, useAuthStore } from './store/useAuthStore';
import { CreateChannel } from './pages/CreateChannel';
import { Header } from './components/Header/Header';
import { BrandLogo } from './components/BrandLogo';
import { VideoAnalytics } from './pages/VideoAnalytics';
import { getEnv } from './utils/Env';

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
  const [watchVideoId, setWatchVideoId] = useState<string | null>(() =>
    getWatchVideoId(window.location.pathname)
  );
  const [directVideo, setDirectVideo] = useState<Video | null>(null);
  const [channelUserId, setChannelUserId] = useState<string | null>(() => getChannelUserId(window.location.pathname));
  const [isAuthRoute, setIsAuthRoute] = useState(() => window.location.pathname === '/auth');
  const [isCreateChannelRoute, setIsCreateChannelRoute] = useState(
    () => window.location.pathname === '/create-channel'
  );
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
      setIsCreateChannelRoute(path === '/create-channel');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!watchVideoId) {
      setDirectVideo(null);
      return;
    }
    let active = true;
    void fetch(`${getEnv().API_BASE_URL}/videos/${encodeURIComponent(watchVideoId)}`)
      .then(async (response) => {
        if (!response.ok) throw new Error('No se ha podido cargar el vídeo.');
        const video: Video = await response.json();
        if (active) setDirectVideo(video);
      })
      .catch(() => {
        if (active) setDirectVideo(null);
      });
    return () => {
      active = false;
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
    setIsCreateChannelRoute(false);
  };

  const goAuth = () => {
    window.history.pushState({}, '', '/auth');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setChannelUserId(null);
    setIsAuthRoute(true);
    setIsCreateChannelRoute(false);
  };

  const handleAuthenticated = (user: User) => {
    setAuthenticatedUser(user);
    void checkAuth();
    window.history.pushState({}, '', '/');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setIsAuthRoute(false);
    setIsCreateChannelRoute(false);
    setChannelUserId(null);
  };

  const goCreateChannel = () => {
    window.history.pushState({}, '', '/create-channel');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setIsCreateChannelRoute(true);
    setIsAuthRoute(false);
    setChannelUserId(null);
  };

  const goMyChannel = () => {
    window.history.pushState({}, '', '/channel');
    setSelectedVideo(null);
    setAnalyticsVideoId(null);
    setIsCreateChannelRoute(false);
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
          channel={auth.channel}
          onLogin={goAuth}
          onLogout={() => void handleLogout()}
          onMyChannel={goMyChannel}
          onCreateChannel={goCreateChannel}
        />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} onViewStatistics={viewStatistics} />
        ) : watchVideoId ? (
          directVideo ? (
            <VideoDetail video={directVideo} onBack={goHome} onViewStatistics={viewStatistics} />
          ) : (
            <p role="status">Cargando vídeo...</p>
          )
        ) : analyticsVideoId ? (
          <VideoAnalytics videoId={analyticsVideoId} onBack={goHome} />
        ) : isAuthRoute ? (
          <Auth onAuthenticated={handleAuthenticated} onBack={goHome} />
        ) : isCreateChannelRoute ? (
          <CreateChannel
            onCreated={(channel) => {
              setChannel(channel);
              goMyChannel();
            }}
            onBack={goHome}
          />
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
