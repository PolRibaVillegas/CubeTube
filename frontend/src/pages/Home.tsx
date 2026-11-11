import { VideoList } from '../components/VideoList/VideoList';
import type { Video } from '../types/video';

type Props = {
  onVideoSelect: (video: Video) => void;
};

export function Home({ onVideoSelect }: Props) {
  return (
    <main className="home-page">
      <VideoList onVideoSelect={onVideoSelect} />
    </main>
  );
}
