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

function getChannelUserId(pathname: string): string | null {
  const match = pathname.match(/^\/(?:channel|user)\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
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
      setChannelUserId(getChannelUserId(path));
      setIsAuthRoute(path === '/auth');
      setIsCreateChannelRoute(path === '/create-channel');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const selectVideo = (video: Video) => {
    window.history.pushState({}, '', `/watch/${encodeURIComponent(video.id)}`);
    setSelectedVideo(video);
    setChannelUserId(null);
  };

  const goHome = () => {
    window.history.pushState({}, '', '/');
    setSelectedVideo(null);
    setChannelUserId(null);
    setIsAuthRoute(false);
    setIsCreateChannelRoute(false);
  };

  const goAuth = () => {
    window.history.pushState({}, '', '/auth');
    setSelectedVideo(null);
    setChannelUserId(null);
    setIsAuthRoute(true);
    setIsCreateChannelRoute(false);
  };

  const handleAuthenticated = (user: User) => {
    setAuthenticatedUser(user);
    void checkAuth();
    window.history.pushState({}, '', '/');
    setIsAuthRoute(false);
    setIsCreateChannelRoute(false);
    setChannelUserId(null);
  };

  const goCreateChannel = () => {
    window.history.pushState({}, '', '/create-channel');
    setIsCreateChannelRoute(true);
    setIsAuthRoute(false);
    setChannelUserId(null);
  };

  const goMyChannel = () => {
    window.history.pushState({}, '', '/channel');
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
        <img src="/protube-logo-removebg-preview.png" className="App-logo" alt="ProTube" />
        <Header
          user={auth.user}
          channel={auth.channel}
          onLogin={goAuth}
          onLogout={() => void handleLogout()}
          onMyChannel={goMyChannel}
          onCreateChannel={goCreateChannel}
        />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} />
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
