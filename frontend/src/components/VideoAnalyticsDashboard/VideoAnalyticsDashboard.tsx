type Props = {
  stats: {
    title: string;
    duration: number;
    views: number;
    likes: number;
  };
};

export function VideoAnalyticsDashboard({ stats }: Props) {
  const metrics = [
    { label: 'Views', value: stats.views },
    { label: 'Likes', value: stats.likes },
  ];
  const duration = `${Math.floor(stats.duration / 60)}:${String(Math.floor(stats.duration % 60)).padStart(2, '0')}`;

  return (
    <section className="video-analytics" aria-labelledby="video-analytics-title">
      <h2 id="video-analytics-title">{stats.title}</h2>
      <dl className="video-analytics-grid">
        {metrics.map((metric) => (
          <div className="video-analytics-card" key={metric.label}>
            <dt>{metric.label}</dt>
            <dd>{metric.value.toLocaleString()}</dd>
          </div>
        ))}
        <div className="video-analytics-card">
          <dt>Duration</dt>
          <dd>{duration}</dd>
        </div>
      </dl>
    </section>
  );
}
