import { useMemo, useState } from 'react';
import type { VideoStatistics } from '../../types/videoAnalytics';

type Props = { stats: VideoStatistics };
type RangeDays = 7 | 30 | 90;

const chartWidth = 800;
const chartHeight = 280;
const chartPadding = { top: 20, right: 24, bottom: 44, left: 48 };

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return dateKey(date) === value ? date : null;
}

export function VideoAnalyticsDashboard({ stats }: Props) {
  const [rangeDays, setRangeDays] = useState<RangeDays>(30);
  const chart = useMemo(() => {
    const today = new Date();
    const lastDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const firstDate = new Date(lastDate);
    firstDate.setDate(firstDate.getDate() - rangeDays + 1);
    const dailyViews = new Map<string, number>();

    for (const viewDate of stats.view_dates ?? []) {
      if (parseDateKey(viewDate)) {
        dailyViews.set(viewDate, (dailyViews.get(viewDate) ?? 0) + 1);
      }
    }

    const dates = Array.from({ length: rangeDays }, (_, index) => {
      const date = new Date(firstDate);
      date.setDate(firstDate.getDate() + index);
      return date;
    });
    const values = dates.map((date) => ({
      date,
      key: dateKey(date),
      views: dailyViews.get(dateKey(date)) ?? 0,
    }));
    const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
    const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
    const scaleMax = Math.max(4, Math.ceil(Math.max(...values.map((item) => item.views)) / 4) * 4);
    const points = values.map((item, index) => ({
      ...item,
      x: chartPadding.left + (index / (rangeDays - 1)) * plotWidth,
      y: chartPadding.top + plotHeight - (item.views / scaleMax) * plotHeight,
    }));

    return {
      points,
      plotHeight,
      plotWidth,
      scaleMax,
      total: values.reduce((sum, item) => sum + item.views, 0),
      hasHistory: (stats.view_dates ?? []).some((viewDate) => parseDateKey(viewDate)),
    };
  }, [rangeDays, stats.view_dates]);

  const duration = `${Math.floor(stats.duration / 60)}:${String(Math.floor(stats.duration % 60)).padStart(2, '0')}`;
  const metrics = [
    { label: 'Visualizaciones totales', value: stats.views },
    { label: 'Me gusta', value: stats.likes },
    { label: 'Duración', value: duration },
  ];
  const tickIndexes = Array.from(
    new Set([
      0,
      Math.round((rangeDays - 1) / 4),
      Math.round((rangeDays - 1) / 2),
      Math.round((3 * (rangeDays - 1)) / 4),
      rangeDays - 1,
    ])
  );
  const linePoints = chart.points.map(({ x, y }) => `${x},${y}`).join(' ');

  return (
    <section className="video-analytics" aria-labelledby="video-analytics-title">
      <h2 id="video-analytics-title">{stats.title}</h2>
      <dl className="video-analytics-grid">
        {metrics.map((metric) => (
          <div className="video-analytics-card" key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{typeof metric.value === 'number' ? metric.value.toLocaleString('es-ES') : metric.value}</dd>
          </div>
        ))}
      </dl>

      <section className="video-analytics-chart" aria-labelledby="video-views-title">
        <div className="video-analytics-chart-header">
          <div>
            <h3 id="video-views-title">Visualizaciones en el tiempo</h3>
            <p>
              {chart.total.toLocaleString('es-ES')} visualizaciones en los últimos {rangeDays} días
            </p>
          </div>
          <div className="video-analytics-range" role="group" aria-label="Periodo del gráfico">
            {([7, 30, 90] as const).map((days) => (
              <button type="button" key={days} aria-pressed={rangeDays === days} onClick={() => setRangeDays(days)}>
                {days} días
              </button>
            ))}
          </div>
        </div>

        {chart.hasHistory ? (
          <div className="video-analytics-chart-scroll">
            <svg
              className="video-analytics-svg"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-labelledby="video-views-chart-title video-views-chart-description"
            >
              <title id="video-views-chart-title">Visualizaciones diarias de {stats.title}</title>
              <desc id="video-views-chart-description">
                Gráfico de líneas con las visualizaciones de cada día durante los últimos {rangeDays} días.
              </desc>
              {[0, 1, 2, 3, 4].map((tick) => {
                const y = chartPadding.top + (tick / 4) * chart.plotHeight;
                const value = Math.round(chart.scaleMax * (1 - tick / 4));
                return (
                  <g key={tick}>
                    <line
                      x1={chartPadding.left}
                      x2={chartWidth - chartPadding.right}
                      y1={y}
                      y2={y}
                      className="video-analytics-grid-line"
                    />
                    <text x={chartPadding.left - 10} y={y + 4} textAnchor="end" className="video-analytics-axis-label">
                      {value}
                    </text>
                  </g>
                );
              })}
              <polyline points={linePoints} className="video-analytics-line" />
              {chart.points.map((point) => (
                <circle
                  key={point.key}
                  cx={point.x}
                  cy={point.y}
                  r={rangeDays === 7 ? 4 : 2.5}
                  className="video-analytics-point"
                >
                  <title>
                    {point.date.toLocaleDateString('es-ES', { dateStyle: 'medium' })}: {point.views}{' '}
                    {point.views === 1 ? 'visualización' : 'visualizaciones'}
                  </title>
                </circle>
              ))}
              {tickIndexes.map((index) => {
                const point = chart.points[index];
                return (
                  <text
                    key={point.key}
                    x={point.x}
                    y={chartHeight - 12}
                    textAnchor="middle"
                    className="video-analytics-axis-label"
                  >
                    {point.date.toLocaleDateString('es-ES', {
                      day: 'numeric',
                      ...(rangeDays === 7 ? { month: 'short' as const } : {}),
                    })}
                  </text>
                );
              })}
            </svg>
          </div>
        ) : (
          <p className="video-analytics-empty">
            Aún no hay historial de visualizaciones. El gráfico se actualizará a medida que se reproduzca el vídeo.
          </p>
        )}
      </section>
    </section>
  );
}
