import { useMemo, useState } from 'react';
import type { VideoStatistics } from '../../types/videoAnalytics';

type Props = { stats: VideoStatistics };
type RangeDays = 'today' | 7 | 30 | 90 | 365;
type ChartValue = { date: Date; key: string; views: number };

const chartWidth = 800;
const chartHeight = 280;
const chartPadding = { top: 20, right: 24, bottom: 44, left: 48 };

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function monthKey(date: Date) {
  return dateKey(date).slice(0, 7);
}

function parseDateKey(value: string | [number, number, number]) {
  let year: number;
  let month: number;
  let day: number;
  if (Array.isArray(value)) {
    [year, month, day] = value;
    if (![year, month, day].every(Number.isInteger)) return null;
  } else {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    [year, month, day] = value.split('-').map(Number);
  }
  const date = new Date(year, month - 1, day);
  const expectedKey = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return dateKey(date) === expectedKey ? date : null;
}

function smoothLinePath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return '';

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index = 0; index < points.length - 1; index++) {
    const start = points[index];
    const end = points[index + 1];
    const before = points[index - 1] ?? start;
    const after = points[index + 2] ?? end;
    const segmentWidth = end.x - start.x;
    const minimumY = Math.min(start.y, end.y);
    const maximumY = Math.max(start.y, end.y);
    const startTangent = (end.y - before.y) / (end.x - before.x || segmentWidth);
    const endTangent = (after.y - start.y) / (after.x - start.x || segmentWidth);
    const firstControlY = Math.max(minimumY, Math.min(maximumY, start.y + (startTangent * segmentWidth) / 3));
    const secondControlY = Math.max(minimumY, Math.min(maximumY, end.y - (endTangent * segmentWidth) / 3));

    path += ` C ${start.x + segmentWidth / 3} ${firstControlY}, ${end.x - segmentWidth / 3} ${secondControlY}, ${end.x} ${end.y}`;
  }
  return path;
}

export function VideoAnalyticsDashboard({ stats }: Props) {
  const [rangeDays, setRangeDays] = useState<RangeDays>(stats.legacy_view_dates_backfilled ? 365 : 30);
  const rangeDayCount = rangeDays === 'today' ? 1 : rangeDays;
  const chart = useMemo(() => {
    const today = new Date();
    const lastDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isMonthly = rangeDays === 365;
    const firstDate = new Date(lastDate);
    firstDate.setDate(firstDate.getDate() - rangeDayCount + 1);
    const dailyViews = new Map<string, number>();

    for (const viewDate of stats.view_dates ?? []) {
      const date = parseDateKey(viewDate);
      if (date) {
        const key = dateKey(date);
        dailyViews.set(key, (dailyViews.get(key) ?? 0) + 1);
      }
    }
    for (const [viewDate, count] of Object.entries(stats.legacy_view_counts_by_date ?? {})) {
      if (parseDateKey(viewDate) && Number.isFinite(count) && count > 0) {
        dailyViews.set(viewDate, (dailyViews.get(viewDate) ?? 0) + count);
      }
    }

    let values: ChartValue[];
    if (isMonthly) {
      const months = Array.from(
        { length: 12 },
        (_, index) => new Date(today.getFullYear(), today.getMonth() - 11 + index, 1)
      );
      const monthlyViews = new Map(months.map((date) => [monthKey(date), 0]));
      for (const [viewDate, count] of dailyViews) {
        const date = parseDateKey(viewDate);
        const key = date ? monthKey(date) : '';
        if (monthlyViews.has(key)) {
          monthlyViews.set(key, (monthlyViews.get(key) ?? 0) + count);
        }
      }
      values = months.map((date) => {
        const key = monthKey(date);
        return { date, key, views: monthlyViews.get(key) ?? 0 };
      });
    } else {
      values = Array.from({ length: rangeDayCount }, (_, index) => {
        const date = new Date(firstDate);
        date.setDate(firstDate.getDate() + index);
        return {
          date,
          key: dateKey(date),
          views: dailyViews.get(dateKey(date)) ?? 0,
        };
      });
    }
    const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
    const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
    const scaleMax = Math.max(4, Math.ceil(Math.max(...values.map((item) => item.views)) / 4) * 4);
    const points = values.map((item, index) => ({
      ...item,
      x:
        values.length === 1
          ? chartPadding.left + plotWidth / 2
          : chartPadding.left + (index / (values.length - 1)) * plotWidth,
      y: chartPadding.top + plotHeight - (item.views / scaleMax) * plotHeight,
    }));
    const activePoints = points.filter((point) => point.views > 0);

    return {
      points,
      activePoints,
      isMonthly,
      isSingleDay: !isMonthly && activePoints.length === 1,
      plotHeight,
      plotWidth,
      scaleMax,
      total: values.reduce((sum, item) => sum + item.views, 0),
      hasHistory: activePoints.length > 0,
    };
  }, [rangeDayCount, rangeDays, stats.view_dates, stats.legacy_view_counts_by_date]);

  const duration = `${Math.floor(stats.duration / 60)}:${String(Math.floor(stats.duration % 60)).padStart(2, '0')}`;
  const metrics = [
    { label: 'Visualizaciones totales', value: stats.views },
    { label: 'Me gusta', value: stats.likes },
    { label: 'Duración', value: duration },
  ];
  const selectedPeriod =
    rangeDays === 'today' ? 'hoy' : rangeDays === 365 ? 'los últimos 12 meses' : `los últimos ${rangeDays} días`;
  const tickIndexes = Array.from(
    new Set([
      0,
      ...(!chart.isMonthly
        ? [
            Math.round((rangeDayCount - 1) / 4),
            Math.round((rangeDayCount - 1) / 2),
            Math.round((3 * (rangeDayCount - 1)) / 4),
            rangeDayCount - 1,
          ]
        : chart.points.map((_, index) => index)),
    ])
  );
  const linePath = smoothLinePath(chart.points);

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
              {chart.total.toLocaleString('es-ES')} {chart.total === 1 ? 'visualización' : 'visualizaciones'}{' '}
              {selectedPeriod === 'hoy' ? selectedPeriod : `en ${selectedPeriod}`}
            </p>
          </div>
          <div className="video-analytics-range" role="group" aria-label="Periodo del gráfico">
            {(['today', 7, 30, 90, 365] as const).map((days) => (
              <button type="button" key={days} aria-pressed={rangeDays === days} onClick={() => setRangeDays(days)}>
                {days === 'today' ? 'Hoy' : days === 365 ? '1 año' : `${days} días`}
              </button>
            ))}
          </div>
        </div>
        {stats.legacy_view_dates_backfilled && (
          <p className="video-analytics-note">
            El historial anterior se ha aproximado con fechas aleatorias; no son fechas reales de visualización.
          </p>
        )}

        {chart.hasHistory ? (
          <div className="video-analytics-chart-scroll">
            <svg
              className={`video-analytics-svg${chart.isSingleDay ? ' video-analytics-svg--single-day' : ''}`}
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              role="img"
              aria-labelledby="video-views-chart-title video-views-chart-description"
            >
              <title id="video-views-chart-title">
                Visualizaciones {chart.isMonthly ? 'mensuales' : 'diarias'} de {stats.title}
              </title>
              <desc id="video-views-chart-description">
                {chart.isSingleDay
                  ? `Gráfico con ${chart.activePoints[0].views} visualizaciones el ${chart.activePoints[0].date.toLocaleDateString('es-ES')}.`
                  : chart.isMonthly
                    ? `Gráfico de líneas con el total de visualizaciones por mes durante ${selectedPeriod}.`
                    : `Gráfico de líneas con las visualizaciones de cada día ${selectedPeriod === 'hoy' ? selectedPeriod : `durante ${selectedPeriod}`}.`}
              </desc>
              {(chart.isSingleDay ? [0, 4] : [0, 1, 2, 3, 4]).map((tick) => {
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
              {!chart.isSingleDay && <path d={linePath} className="video-analytics-line" />}
              {(chart.isSingleDay ? chart.activePoints : chart.points).map((point) => (
                <circle
                  key={point.key}
                  cx={point.x}
                  cy={point.y}
                  r={chart.isSingleDay || rangeDays === 7 ? 5 : 2.5}
                  className="video-analytics-point"
                >
                  <title>
                    {point.date.toLocaleDateString(
                      'es-ES',
                      chart.isMonthly ? { month: 'long', year: 'numeric' } : { dateStyle: 'medium' }
                    )}
                    : {point.views} {point.views === 1 ? 'visualización' : 'visualizaciones'}
                  </title>
                </circle>
              ))}
              {chart.isSingleDay ? (
                <>
                  <text
                    x={chart.activePoints[0].x}
                    y={chart.activePoints[0].y - 12}
                    textAnchor="middle"
                    className="video-analytics-axis-label"
                  >
                    {chart.activePoints[0].views}
                  </text>
                  <text
                    x={chart.activePoints[0].x}
                    y={chartHeight - 12}
                    textAnchor="middle"
                    className="video-analytics-axis-label"
                  >
                    {chart.activePoints[0].date.toLocaleDateString('es-ES', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </text>
                </>
              ) : (
                tickIndexes.map((index) => {
                  const point = chart.points[index];
                  return (
                    <text
                      key={point.key}
                      x={point.x}
                      y={chartHeight - 12}
                      textAnchor="middle"
                      className="video-analytics-axis-label"
                    >
                      {point.date.toLocaleDateString(
                        'es-ES',
                        chart.isMonthly
                          ? { month: 'short' }
                          : {
                              day: 'numeric',
                              ...(rangeDays === 7 ? { month: 'short' as const } : {}),
                            }
                      )}
                    </text>
                  );
                })
              )}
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
