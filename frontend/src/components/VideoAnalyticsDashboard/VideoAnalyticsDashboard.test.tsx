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

function dateMonthsAgo(months: number) {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth() - months, 1);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function dateTupleDaysAgo(days: number): [number, number, number] {
  const [year, month, day] = dateDaysAgo(days).split('-').map(Number);
  return [year, month, day];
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

  it('shows only today’s views when the today range is selected', () => {
    render(<VideoAnalyticsDashboard stats={{ ...stats, view_dates: [...stats.view_dates, dateDaysAgo(1)] }} />);

    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));

    expect(screen.getByText('2 visualizaciones hoy')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hoy' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('img', { name: /Visualizaciones diarias de Un vídeo/ })).toHaveClass(
      'video-analytics-svg--single-day'
    );
    expect(document.querySelector('.video-analytics-point')).toHaveAttribute('cx', '412');
  });

  it('charts real view dates serialized as Java LocalDate arrays', () => {
    render(
      <VideoAnalyticsDashboard
        stats={{
          ...stats,
          view_dates: [dateTupleDaysAgo(0), dateTupleDaysAgo(0), dateTupleDaysAgo(90)],
          legacy_view_counts_by_date: {},
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Hoy' }));
    expect(screen.getByText('2 visualizaciones hoy')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '1 año' }));
    expect(screen.getByText('3 visualizaciones en los últimos 12 meses')).toBeInTheDocument();
    expect(
      Array.from(document.querySelectorAll('.video-analytics-point title')).map((title) => title.textContent)
    ).toEqual(
      expect.arrayContaining([expect.stringContaining('2 visualizaciones'), expect.stringContaining('1 visualización')])
    );
  });

  it('explains when there is no dated view history to chart', () => {
    render(<VideoAnalyticsDashboard stats={{ ...stats, view_dates: [] }} />);

    expect(screen.getByText(/Aún no hay historial de visualizaciones/)).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Visualizaciones diarias de Un vídeo/ })).not.toBeInTheDocument();
  });

  it('shows a minimal chart when all views happened on one day', () => {
    const today = dateDaysAgo(0);
    render(<VideoAnalyticsDashboard stats={{ ...stats, view_dates: [today] }} />);

    const chart = screen.getByRole('img', { name: /Visualizaciones diarias de Un vídeo/ });
    expect(chart).toBeInTheDocument();
    expect(chart).toHaveClass('video-analytics-svg--single-day');
    expect(chart.querySelectorAll('circle')).toHaveLength(1);
    expect(chart).toHaveTextContent('1');
    expect(chart).toHaveTextContent(new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }));
    expect(screen.getByText('1 visualización en los últimos 30 días')).toBeInTheDocument();
  });

  it('shows views from the past year when the yearly range is selected', () => {
    render(
      <VideoAnalyticsDashboard
        stats={{
          ...stats,
          view_dates: [dateMonthsAgo(0), dateMonthsAgo(0), dateMonthsAgo(3), dateMonthsAgo(13)],
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '1 año' }));

    expect(screen.getByText('3 visualizaciones en los últimos 12 meses')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '1 año' })).toHaveAttribute('aria-pressed', 'true');
    const chart = screen.getByRole('img', { name: /Visualizaciones mensuales de Un vídeo/ });
    expect(chart.querySelectorAll('.video-analytics-point')).toHaveLength(12);
    expect(chart.querySelectorAll('.video-analytics-axis-label')).toHaveLength(17);
    expect(chart.querySelector('.video-analytics-point title')).toHaveTextContent(
      new Date(dateMonthsAgo(11)).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
    );
    expect(
      Array.from(chart.querySelectorAll('.video-analytics-point title')).map((title) => title.textContent)
    ).toEqual(
      expect.arrayContaining([expect.stringContaining('2 visualizaciones'), expect.stringContaining('1 visualización')])
    );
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
    expect(screen.getByText('20 visualizaciones en los últimos 12 meses')).toBeInTheDocument();
  });
});
