import './App.css';
import { useEffect, useState } from 'react';
import { VideoList } from './components/VideoList/VideoList';
import { VideoDetail } from './components/VideoDetail/VideoDetail';
import type { Video } from './types/video';

function App() {
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      if (!window.location.pathname.startsWith('/watch/')) setSelectedVideo(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const selectVideo = (video: Video) => {
    window.history.pushState({}, '', `/watch/${encodeURIComponent(video.id)}`);
    setSelectedVideo(video);
  };

  const goHome = () => {
    window.history.pushState({}, '', '/');
    setSelectedVideo(null);
  };

  return (
    <div className="App">
      <header className="App-header">
        <img src="/protube-logo-removebg-preview.png" className="App-logo" alt="ProTube" />
        {selectedVideo ? (
          <VideoDetail video={selectedVideo} onBack={goHome} />
        ) : (
          <VideoList onVideoSelect={selectVideo} />
        )}
      </header>
    </div>
  );
}

export default App;
