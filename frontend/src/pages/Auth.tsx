import { FormEvent, useState } from 'react';
import type { User } from '../types/channel';
import { getEnv } from '../utils/Env';

type Props = { onAuthenticated: (user: User) => void; onBack: () => void };

export function Auth({ onAuthenticated, onBack }: Props) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const endpoint = isRegistering ? '/auth/register' : '/auth/login';
    const body = isRegistering ? { username, email, password } : { username, password };

    try {
      const response = await fetch(`${getEnv().API_BASE_URL}${endpoint}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'El correo o la contraseña no son correctos.'
            : response.status >= 500
              ? 'El servidor no está disponible. Inténtalo de nuevo más tarde.'
              : 'No se ha podido completar la operación. Inténtalo de nuevo.'
        );
      }

      const user: User = await response.json();
      localStorage.setItem('protube.user', JSON.stringify(user));
      onAuthenticated(user);
    } catch (authError: unknown) {
      setError(
        authError instanceof TypeError
          ? 'No se puede conectar con el servidor. Comprueba que el backend esté iniciado.'
          : authError instanceof Error
            ? authError.message
            : 'No se ha podido iniciar sesión.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      <h1>{isRegistering ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <p>{isRegistering ? 'Crea tu cuenta para publicar vídeos.' : 'Accede a tu canal y a tus vídeos.'}</p>
      <form onSubmit={handleSubmit}>
        <label htmlFor="auth-username">Nombre de usuario</label>
        <input
          id="auth-username"
          value={username}
          autoComplete="username"
          onChange={(event) => {
            setUsername(event.target.value);
            setError(null);
          }}
          required
        />
        {isRegistering && (
          <>
            <label htmlFor="auth-email">Correo electrónico</label>
            <input
              id="auth-email"
              type="email"
              value={email}
              autoComplete="email"
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
              required
            />
          </>
        )}
        <label htmlFor="auth-password">Contraseña</label>
        <input
          id="auth-password"
          type="password"
          value={password}
          autoComplete={isRegistering ? 'new-password' : 'current-password'}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Comprobando...' : isRegistering ? 'Registrarse' : 'Iniciar sesión'}
        </button>
      </form>
      <button type="button" onClick={() => setIsRegistering((value) => !value)}>
        {isRegistering ? 'Ya tengo una cuenta' : 'Crear una cuenta'}
      </button>
    </main>
  );
}
