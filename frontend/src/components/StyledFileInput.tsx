import type { ChangeEvent } from 'react';

type Props = {
  id: string;
  label: string;
  accept: string;
  selectedName?: string | null;
  emptyText?: string;
  selectedText?: string;
  helpText?: string;
  icon?: 'upload' | 'video' | 'image';
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function StyledFileInput({
  id,
  label,
  accept,
  selectedName,
  emptyText = 'Haz clic para seleccionar o arrastra un archivo',
  selectedText = 'Cambiar archivo seleccionado',
  helpText,
  icon = 'upload',
  onChange,
}: Props) {
  return (
    <div className="styled-file-input">
      <input
        className="styled-file-input-native"
        id={id}
        type="file"
        accept={accept}
        aria-label={label}
        onChange={onChange}
      />
      <label className="styled-file-input-label" htmlFor={id}>
        <svg
          className="styled-file-input-icon"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {icon === 'upload' && (
            <>
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M5 20h14" />
            </>
          )}
          {icon === 'video' && (
            <>
              <rect x="3" y="6" width="13" height="12" rx="2" />
              <path d="m16 10 5-3v10l-5-3z" />
            </>
          )}
          {icon === 'image' && (
            <>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <circle cx="8.5" cy="9" r="1.5" />
              <path d="m3 17 5-5 4 4 3-3 6 6" />
            </>
          )}
        </svg>
        <span>{selectedName ? selectedText : emptyText}</span>
      </label>
      <p className="styled-file-input-name" aria-live="polite">
        {selectedName ? `Archivo seleccionado: ${selectedName}` : helpText ?? 'No hay ningún archivo seleccionado'}
      </p>
    </div>
  );
}
