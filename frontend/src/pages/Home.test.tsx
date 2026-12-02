import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fetchMock from 'jest-fetch-mock';
import { http, HttpResponse } from 'msw';
import { server } from '../mocks/server';
import { Home } from './Home';

jest.mock('../utils/Env', () => ({
  getEnv: () => ({
    API_BASE_URL: 'http://localhost:8080/api',
    MEDIA_BASE_URL: 'http://localhost:8080/media',
  }),
}));

jest.mock('../components/BrandLogo', () => ({
  BrandLogo: ({ size }: { size: string }) => <span data-testid={`brand-logo-${size}`}>CubeTube</span>,
}));

describe('Home video search', () => {
  beforeAll(() => server.listen());

  beforeEach(() => {
    fetchMock.dontMock();
  });

  afterEach(() => {
    server.resetHandlers();
    fetchMock.doMock();
  });

  afterAll(() => server.close());

  it('displays the results returned by the search API', async () => {
    const user = userEvent.setup();
    render(<Home onVideoSelect={jest.fn()} />);

    expect(await screen.findByRole('heading', { name: 'Cat videos' })).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar vídeos' }), 'space');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByRole('heading', { name: 'Space search result' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Cat videos' })).not.toBeInTheDocument();
  });

  it('shows an accessible error when the API cannot be reached', async () => {
    server.use(http.get('*/api/videos/search', () => HttpResponse.error()));

    render(<Home onVideoSelect={jest.fn()} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('No se han podido buscar los vídeos.');
  });

  it('shows the empty-search state when the API returns no matches', async () => {
    const user = userEvent.setup();
    render(<Home onVideoSelect={jest.fn()} />);

    await screen.findByRole('heading', { name: 'Cat videos' });
    await user.type(screen.getByRole('searchbox', { name: 'Buscar vídeos' }), 'unmatched');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByRole('status')).toHaveTextContent('No se encontraron vídeos.');
  });

  it('offers the brand and an accessible search form', async () => {
    render(<Home onVideoSelect={jest.fn()} />);

    expect(screen.getByTestId('brand-logo-large')).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Buscar vídeos' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Cat videos' })).toBeInTheDocument();
  });
});
