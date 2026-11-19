import { BrandLogo } from '../components/BrandLogo';
import { VideoList } from '../components/VideoList/VideoList';
import type { Video } from '../types/video';

type Props = {
  onVideoSelect: (video: Video) => void;
};

export function Home({ onVideoSelect }: Props) {
  return (
    <main className="home-page home-page-with-brand">
      <BrandLogo size="large" />
      <VideoList onVideoSelect={onVideoSelect} />
    </main>
  );
}
