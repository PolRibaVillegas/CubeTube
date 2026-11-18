import { useEffect, useState } from 'react';

type Props = {
  src?: string | null;
  name: string;
  size?: 'small' | 'medium' | 'large';
};

export function Avatar({ src, name, size = 'medium' }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';

  if (!src || failed) {
    return (
      <span
        className={`avatar avatar--${size} avatar--fallback`}
        role="img"
        aria-label={`Foto de perfil de ${name}`}
      >
        {initials}
      </span>
    );
  }

  return (
    <img
      className={`avatar avatar--${size}`}
      src={src}
      alt={`Foto de perfil de ${name}`}
      onError={() => setFailed(true)}
    />
  );
}
