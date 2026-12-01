package com.tecnocampus.LS2.protube_back.services.outputDTO;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public record VideoStatisticsInformation(
        String video_id,
        String title,
        String description,
        String url,
        String thumbnail_url,
        double duration,
        int views,
        int likes,
        List<LocalDate> view_dates,
        Map<String, Integer> legacy_view_counts_by_date,
        boolean legacy_view_dates_backfilled
) {
    public VideoStatisticsInformation(
            String video_id,
            String title,
            String description,
            String url,
            String thumbnail_url,
            double duration,
            int views,
            int likes,
            List<LocalDate> view_dates
    ) {
        this(video_id, title, description, url, thumbnail_url, duration, views, likes, view_dates, Map.of(), false);
    }

    public VideoStatisticsInformation(
            String video_id,
            String title,
            String description,
            String url,
            String thumbnail_url,
            double duration,
            int views,
            int likes,
            List<LocalDate> view_dates,
            boolean legacy_view_dates_backfilled
    ) {
        this(video_id, title, description, url, thumbnail_url, duration, views, likes, view_dates, Map.of(),
                legacy_view_dates_backfilled);
    }

    public VideoStatisticsInformation {
        view_dates = List.copyOf(view_dates);
        legacy_view_counts_by_date = Map.copyOf(legacy_view_counts_by_date);
    }
}
