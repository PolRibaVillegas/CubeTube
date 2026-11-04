import './App.css';
import { useEffect, useState } from 'react';
import { VideoDetail } from './components/VideoDetail/VideoDetail';
import { ChannelPage } from './components/ChannelPage/ChannelPage';
import type { Video } from './types/video';
import { Auth } from './pages/Auth';
import { Home } from './pages/Home';
import type { User } from './types/channel';

function getChannelUserId(pathname: string): string | null {
  const match = pathname.match(/^\/(?:channel|user)\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getStoredUser(): User | null {
  try {
    const storedUser = localStorage.getItem('protube.user');
    return storedUser ? (JSON.parse(storedUser) as User) : null;
  } catch {
    return null;
  }
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [channelUserId, setChannelUserId] = useState<string | null>(
    () => getChannelUserId(window.location.pathname) ?? getStoredUser()?.user_id ?? null
  );
  const [isAuthRoute, setIsAuthRoute] = useState(() => window.location.pathname === '/auth');

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setSelectedVideo(null);
      setChannelUserId(getChannelUserId(path));
      setIsAuthRoute(path === '/auth');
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
  };

  const goAuth = () => {
    window.history.pushState({}, '', '/auth');
    setSelectedVideo(null);
    setChannelUserId(null);
    setIsAuthRoute(true);
  };

  const handleAuthenticated = (user: User) => {
    window.history.pushState({}, '', `/channel/${encodeURIComponent(user.user_id)}`);
    setIsAuthRoute(false);
    setChannelUserId(user.user_id);
  };

  return (
    <div className="App">
      <header className="App-header">
        <img src="/protube-logo-removebg-preview.png" className="App-logo" alt="ProTube" />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} />
        ) : isAuthRoute ? (
          <Auth onAuthenticated={handleAuthenticated} onBack={goHome} />
        ) : channelUserId ? (
          <ChannelPage userId={channelUserId} onVideoSelect={selectVideo} onBack={goHome} />
        ) : (
          <Home onLogin={goAuth} onVideoSelect={selectVideo} />
        )}
      </header>
    </div>
  );
}

export default App;
