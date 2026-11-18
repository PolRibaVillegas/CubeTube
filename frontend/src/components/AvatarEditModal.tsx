import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { getCroppedImageFile } from '../utils/cropImage';
import { StyledFileInput } from './StyledFileInput';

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
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setUrl(currentUrl?.startsWith('data:') ? '' : currentUrl ?? '');
    setFile(null);
    setPreview(currentUrl ?? '');
    setError(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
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
    setIsImageLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => setError('No se ha podido leer la imagen seleccionada.');
    reader.readAsDataURL(nextFile);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      if (file && preview) {
        const croppedFile = await getCroppedImageFile(
          preview,
          croppedAreaPixels ?? { x: 0, y: 0, width: 512, height: 512 },
          file.name
        );
        await onSave(croppedFile);
      } else {
        await onSave(file ?? url.trim());
      }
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
        {file && preview ? (
          <div className="avatar-crop-section">
            <p id="avatar-crop-description">Recorta y ajusta tu imagen</p>
            <div
              className="avatar-cropper"
              role="group"
              aria-label="Área de recorte circular"
              aria-describedby="avatar-crop-description"
            >
              {isImageLoading && <p role="status" className="avatar-crop-loading">Cargando imagen...</p>}
              <Cropper
                image={preview}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                onMediaLoaded={() => setIsImageLoading(false)}
              />
            </div>
            <label htmlFor="avatar-zoom">Ajustar zoom</label>
            <input
              id="avatar-zoom"
              className="avatar-zoom"
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              aria-label="Ajustar zoom de la imagen"
              aria-valuemin={1}
              aria-valuemax={3}
              aria-valuenow={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
            />
          </div>
        ) : (
          <div className="avatar-modal-preview">
            {preview ? (
              <img src={preview} alt={`Previsualización de ${name}`} />
            ) : (
              <span role="img" aria-label={`Previsualización de ${name}`}>Sin imagen</span>
            )}
          </div>
        )}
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
          <StyledFileInput
            id="avatar-modal-file"
            accept="image/png,image/jpeg,image/webp"
            label="Seleccionar archivo de avatar"
            selectedName={file?.name}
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
