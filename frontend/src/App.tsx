import './App.css';
import { useEffect, useState } from 'react';
import { VideoList } from './components/VideoList/VideoList';
import { VideoDetail } from './components/VideoDetail/VideoDetail';
import { ChannelPage } from './components/ChannelPage/ChannelPage';
import type { Video } from './types/video';

function getChannelUserId(pathname: string): string | null {
  const match = pathname.match(/^\/(?:channel|user)\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function App() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [channelUserId, setChannelUserId] = useState<string | null>(() => getChannelUserId(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setSelectedVideo(null);
      setChannelUserId(getChannelUserId(path));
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
  };

  return (
    <div className="App">
      <header className="App-header">
        <img src="/protube-logo-removebg-preview.png" className="App-logo" alt="ProTube" />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} />
        ) : channelUserId ? (
          <ChannelPage userId={channelUserId} onVideoSelect={selectVideo} onBack={goHome} />
        ) : (
          <VideoList onVideoSelect={selectVideo} />
        )}
      </header>
    </div>
  );
}

export default App;
