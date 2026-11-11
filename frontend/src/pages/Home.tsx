import { VideoList } from '../components/VideoList/VideoList';
import type { Video } from '../types/video';

type Props = {
  onLogin: () => void;
  onVideoSelect: (video: Video) => void;
};

export function Home({ onLogin, onVideoSelect }: Props) {
  return (
    <main className="home-page">
      <section className="login-entry" aria-labelledby="login-entry-title">
        <h1 id="login-entry-title">Mira y comparte tus vídeos</h1>
        <p>Inicia sesión para acceder a tu canal y subir vídeos.</p>
        <button type="button" className="login-button" onClick={onLogin}>
          Iniciar sesión o registrarse
        </button>
      </section>
      <VideoList onVideoSelect={onVideoSelect} />
    </main>
  );
}
