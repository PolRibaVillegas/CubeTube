import type { Channel, User } from '../../types/channel';

type Props = {
  user: User | null;
  channel: Channel | null;
  onLogin: () => void;
  onLogout: () => void;
  onMyChannel: () => void;
  onCreateChannel: () => void;
};

export function Header({ user, channel, onLogin, onLogout, onMyChannel, onCreateChannel }: Props) {
  return (
    <nav aria-label="Navegación principal">
      {!user ? (
        <button type="button" onClick={onLogin}>
          Iniciar sesión
        </button>
      ) : (
        <>
          <button type="button" onClick={onLogout}>
            Cerrar sesión
          </button>
          <button type="button" onClick={channel ? onMyChannel : onCreateChannel}>
            {channel ? 'Mi Canal' : 'Crea tu propio canal'}
          </button>
        </>
      )}
    </nav>
  );
}
