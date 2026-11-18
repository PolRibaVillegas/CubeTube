import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';

type Props = {
  isOpen: boolean;
  name: string;
  currentUrl?: string | null;
  onClose: () => void;
  onSave: (newUrlOrFile: string | File) => Promise<void>;
};

const allowedTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
const maxFileSize = 2 * 1024 * 1024;

export function AvatarEditModal({ isOpen, name, currentUrl, onClose, onSave }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState(currentUrl?.startsWith('data:') ? '' : currentUrl ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(currentUrl ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setUrl(currentUrl?.startsWith('data:') ? '' : currentUrl ?? '');
    setFile(null);
    setPreview(currentUrl ?? '');
    setError(null);
    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.querySelector<HTMLInputElement>('input')?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, currentUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const nextFile = event.target.files?.[0] ?? null;
    setError(null);
    if (!nextFile) {
      setFile(null);
      setPreview(currentUrl ?? '');
      return;
    }
    if (!allowedTypes.has(nextFile.type)) {
      setError('Formato no válido. Usa PNG, JPEG o WebP.');
      setFile(null);
      event.target.value = '';
      return;
    }
    if (nextFile.size > maxFileSize) {
      setError('La imagen supera el tamaño máximo de 2 MB.');
      setFile(null);
      event.target.value = '';
      return;
    }
    setFile(nextFile);
    setUrl('');
    const reader = new FileReader();
    reader.onload = () => setPreview(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => setError('No se ha podido leer la imagen seleccionada.');
    reader.readAsDataURL(nextFile);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await onSave(file ?? url.trim());
      onClose();
    } catch (saveError: unknown) {
      setError(saveError instanceof Error ? saveError.message : 'No se ha podido guardar la foto.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="avatar-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div
        ref={dialogRef}
        className="avatar-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-modal-title"
      >
        <h2 id="avatar-modal-title">Editar foto de perfil</h2>
        <div className="avatar-modal-preview">
          {preview ? (
            <img src={preview} alt={`Previsualización de ${name}`} />
          ) : (
            <span role="img" aria-label={`Previsualización de ${name}`}>Sin imagen</span>
          )}
        </div>
        <form onSubmit={(event) => void submit(event)}>
          <label htmlFor="avatar-modal-url">URL de la foto</label>
          <input
            id="avatar-modal-url"
            type="url"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setFile(null);
              setPreview(event.target.value);
              setError(null);
            }}
            placeholder="https://..."
          />
          <label htmlFor="avatar-modal-file">O selecciona una imagen</label>
          <input
            id="avatar-modal-file"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={selectFile}
          />
          {error && <p role="alert">{error}</p>}
          <div className="avatar-modal-actions">
            <button type="button" onClick={onClose} disabled={isSaving}>Cancelar</button>
            <button type="submit" disabled={isSaving}>
              {isSaving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
