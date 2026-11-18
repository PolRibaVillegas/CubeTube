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
      <button type="button" className="back-button" onClick={onBack}>
        ← Volver
      </button>
      <section className="create-channel-card" aria-labelledby="create-channel-title">
        <h1 id="create-channel-title">Crear canal</h1>
        <p className="create-channel-subtitle">Define la identidad principal de tu canal.</p>
        <form className="create-channel-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="channel-name">Nombre del canal</label>
            <input
              id="channel-name"
              name="channelName"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ej. Mi canal de tecnología"
              required
            />
          </div>
          <div className="form-field form-field-description">
            <label htmlFor="channel-description">Descripción</label>
            <textarea
              id="channel-description"
              name="channelDescription"
              rows={5}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Cuéntale a la comunidad de qué trata tu canal"
            />
          </div>
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="create-channel-submit">
            Crear canal
          </button>
        </form>
      </section>
    </main>
  );
}
