import { VideoList } from '../components/VideoList/VideoList';
import type { Video } from '../types/video';

type Props = {
  onLogin: () => void;
  onVideoSelect: (video: Video) => void;
};

export function Home({ onLogin, onVideoSelect }: Props) {
  return (
    <main className="home-page">
      <button type="button" className="back-button" onClick={onLogin}>
        Iniciar sesión
      </button>
      <VideoList onVideoSelect={onVideoSelect} />
    </main>
  );
}
