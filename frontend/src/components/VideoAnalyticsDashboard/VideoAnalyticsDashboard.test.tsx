import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { VideoAnalyticsDashboard } from './VideoAnalyticsDashboard';
import type { VideoStatistics } from '../../types/videoAnalytics';

function dateDaysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const stats: VideoStatistics = {
  video_id: 'video-1',
  title: 'Un vídeo',
  description: 'Descripción',
  duration: 125,
  views: 10,
  likes: 3,
  view_dates: [dateDaysAgo(0), dateDaysAgo(0), dateDaysAgo(10)],
};

describe('VideoAnalyticsDashboard', () => {
  it('charts daily views and changes the selected time range', () => {
    render(<VideoAnalyticsDashboard stats={stats} />);

    expect(screen.getByRole('img', { name: /Visualizaciones diarias de Un vídeo/ })).toBeInTheDocument();
    const line = document.querySelector('.video-analytics-line');
    expect(line?.tagName.toLowerCase()).toBe('path');
    expect(line?.getAttribute('d')).toContain(' C ');
    expect(screen.getByText('3 visualizaciones en los últimos 30 días')).toBeInTheDocument();
    expect(screen.getByText('Visualizaciones totales').nextElementSibling).toHaveTextContent('10');

    fireEvent.click(screen.getByRole('button', { name: '7 días' }));

    expect(screen.getByText('2 visualizaciones en los últimos 7 días')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '7 días' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('explains when there is no dated view history to chart', () => {
    render(<VideoAnalyticsDashboard stats={{ ...stats, view_dates: [] }} />);

    expect(screen.getByText(/Aún no hay historial de visualizaciones/)).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Visualizaciones diarias de Un vídeo/ })).not.toBeInTheDocument();
  });

  it('shows views from the past year when the yearly range is selected', () => {
    const yearOldDate = dateDaysAgo(200);
    render(<VideoAnalyticsDashboard stats={{ ...stats, view_dates: [yearOldDate] }} />);

    fireEvent.click(screen.getByRole('button', { name: '1 año' }));

    expect(screen.getByText('1 visualización en los últimos 365 días')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 año' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('defaults to the yearly range and labels synthetic legacy view history', () => {
    render(
      <VideoAnalyticsDashboard
        stats={{
          ...stats,
          view_dates: [],
          legacy_view_counts_by_date: { [dateDaysAgo(200)]: 20 },
          legacy_view_dates_backfilled: true,
        }}
      />
    );

    expect(screen.getByRole('button', { name: '1 año' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/fechas aleatorias; no son fechas reales/)).toBeInTheDocument();
    expect(screen.getByText('20 visualizaciones en los últimos 365 días')).toBeInTheDocument();
  });
});
