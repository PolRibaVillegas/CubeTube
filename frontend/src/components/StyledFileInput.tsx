import type { ChangeEvent } from 'react';

type Props = {
  id: string;
  label: string;
  accept: string;
  selectedName?: string | null;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

export function StyledFileInput({ id, label, accept, selectedName, onChange }: Props) {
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
          <path d="M12 16V4" />
          <path d="m7 9 5-5 5 5" />
          <path d="M5 20h14" />
        </svg>
        <span>{selectedName ? 'Cambiar archivo seleccionado' : 'Haz clic para seleccionar o arrastra un archivo'}</span>
      </label>
      <p className="styled-file-input-name" aria-live="polite">
        {selectedName ? `Archivo seleccionado: ${selectedName}` : 'No hay ningún archivo seleccionado'}
      </p>
    </div>
  );
}
