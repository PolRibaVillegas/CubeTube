import { FormEvent, useState } from 'react';
import type { User } from '../types/channel';
import { getEnv } from '../utils/Env';

type Props = { onAuthenticated: (user: User) => void; onBack: () => void };
type AuthResponse = User & { password?: string; email?: string };

export function Auth({ onAuthenticated, onBack }: Props) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const endpoint = isRegistering ? '/users/register' : '/users/login';
    const request = isRegistering
      ? { method: 'POST', body: JSON.stringify({ username, email, password }) }
      : { method: 'POST', body: undefined };
    const url = isRegistering
      ? `${getEnv().API_BASE_URL}${endpoint}`
      : `${getEnv().API_BASE_URL}${endpoint}?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;

    try {
      const response = await fetch(url, {
        method: request.method,
        headers: isRegistering ? { 'Content-Type': 'application/json' } : undefined,
        body: request.body,
      });
      if (!response.ok) throw new Error('Las credenciales no son válidas.');
      const user: AuthResponse = await response.json();
      localStorage.setItem('protube.user', JSON.stringify(user));
      onAuthenticated(user);
    } catch (authError: unknown) {
      setError(authError instanceof Error ? authError.message : 'No se ha podido iniciar sesión.');
    }
  }

  return (
    <main className="auth-page">
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver a vídeos
      </button>
      <h1>{isRegistering ? 'Crear cuenta' : 'Iniciar sesión'}</h1>
      <form onSubmit={handleSubmit}>
        {isRegistering && (
          <>
            <label htmlFor="auth-username">Nombre de usuario</label>
            <input id="auth-username" value={username} onChange={(event) => setUsername(event.target.value)} required />
          </>
        )}
        <label htmlFor="auth-email">Correo electrónico</label>
        <input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        <label htmlFor="auth-password">Contraseña</label>
        <input
          id="auth-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit">{isRegistering ? 'Registrarse' : 'Iniciar sesión'}</button>
      </form>
      <button type="button" onClick={() => setIsRegistering((value) => !value)}>
        {isRegistering ? 'Ya tengo una cuenta' : 'Crear una cuenta'}
      </button>
    </main>
  );
}
