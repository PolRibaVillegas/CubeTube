import type { User } from '../../types/channel';

type Props = {
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  onMyChannel: () => void;
};

export function Header({ user, onLogin, onLogout, onMyChannel }: Props) {
  return (
    <nav aria-label="Navegación principal">
      {!user ? (
        <button type="button" className="nav-action nav-action-secondary" onClick={onLogin}>
          Iniciar sesión
        </button>
      ) : (
        <>
          <button type="button" className="nav-action nav-action-secondary" onClick={onLogout}>
            Cerrar sesión
          </button>
          <button type="button" className="nav-action nav-action-primary" onClick={onMyChannel}>
            Mi Canal
          </button>
        </>
      )}
    </nav>
  );
}
