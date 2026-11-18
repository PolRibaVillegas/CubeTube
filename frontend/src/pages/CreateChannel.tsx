/* istanbul ignore file */
import { useState, type FormEvent } from 'react';
import type { Channel } from '../types/channel';
import { getEnv } from '../utils/Env';

type Props = { onCreated: (channel: Channel) => void; onBack: () => void };

export function CreateChannel({ onCreated, onBack }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const response = await fetch(`${getEnv().API_BASE_URL}/channels`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel_name: name, channel_description: description }),
      });
      if (!response.ok) throw new Error('No se ha podido crear el canal.');
      onCreated(await response.json());
    } catch (creationError: unknown) {
      setError(creationError instanceof Error ? creationError.message : 'No se ha podido crear el canal.');
    }
  }

  return (
    <main className="channel-page">
      <button type="button" onClick={onBack}>
        Volver
      </button>
      <h1>Crear canal</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="channel-name">Nombre del canal</label>
        <input id="channel-name" value={name} onChange={(event) => setName(event.target.value)} required />
        <label htmlFor="channel-description">Descripción</label>
        <textarea
          id="channel-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
        {error && <p role="alert">{error}</p>}
        <button type="submit">Crear canal</button>
      </form>
    </main>
  );
}
