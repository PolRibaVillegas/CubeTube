import { BrandLogo } from '../components/BrandLogo';
import { VideoList } from '../components/VideoList/VideoList';
import { useVideoSearch } from '../hooks/useVideoSearch';
import type { Video } from '../types/video';

type Props = {
  onVideoSelect: (video: Video) => void;
};

export function Home({ onVideoSelect }: Props) {
  const search = useVideoSearch();

  return (
    <main className="home-page home-page-with-brand">
      <BrandLogo size="large" />
      <VideoList
        videos={search.videos}
        isLoading={search.isLoading}
        error={search.error}
        onVideoSelect={onVideoSelect}
        searchQuery={search.searchQuery}
        onSearchQueryChange={search.setSearchQuery}
        onSearchSubmit={search.submitSearch}
        isSearchActive={search.isSearchActive}
      />
    </main>
  );
}
