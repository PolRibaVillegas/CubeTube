type Props = {
  size?: 'default' | 'large';
};

export function BrandLogo({ size = 'default' }: Props) {
  const isLarge = size === 'large';

  return (
    <a className={`brand-logo${isLarge ? ' brand-logo-large' : ''}`} href="/" aria-label="CubeTube - Ir al inicio">
      <svg
        className="brand-logo-icon"
        width={isLarge ? 96 : 36}
        height={isLarge ? 96 : 36}
        viewBox="0 0 36 36"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="brand-logo-left" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
          <linearGradient id="brand-logo-right" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="brand-logo-top" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#fde047" />
          </linearGradient>
        </defs>
        <path d="M18 3 32 10.5v15L18 33 4 25.5v-15L18 3Z" fill="url(#brand-logo-top)" />
        <path d="m4 10.5 14 7.7v14.8L4 25.5v-15Z" fill="url(#brand-logo-left)" />
        <path d="m32 10.5-14 7.7V33l14-7.5v-15Z" fill="url(#brand-logo-right)" />
        <path d="m18 18.2 5.2 2.9-5.2 2.8-5.2-2.8 5.2-2.9Z" fill="#fff" opacity=".92" />
      </svg>
      <span className="brand-logo-text">
        <span className="brand-logo-cube">Cube</span>
        <span className="brand-logo-tube">Tube</span>
      </span>
    </a>
  );
}
