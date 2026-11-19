import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { BrandLogo } from './BrandLogo';

it('renders the CubeTube brand link and decorative cube icon', () => {
  render(<BrandLogo />);

  expect(screen.getByRole('link', { name: 'CubeTube - Ir al inicio' })).toHaveAttribute('href', '/');
  expect(screen.getByText('Cube', { exact: true })).toBeInTheDocument();
  expect(screen.getByText('Tube', { exact: true })).toBeInTheDocument();
  expect(document.querySelector('svg[aria-hidden="true"]')).toBeInTheDocument();
});

it('renders the large variant with expanded dimensions', () => {
  render(<BrandLogo size="large" />);

  expect(document.querySelector('.brand-logo-large')).toBeInTheDocument();
  expect(document.querySelector('.brand-logo-icon')).toHaveAttribute('width', '96');
  expect(document.querySelector('.brand-logo-icon')).toHaveAttribute('height', '96');
});
