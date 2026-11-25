package com.tecnocampus.LS2.protube_back.services.outputDTO;

import java.time.LocalDate;
import java.util.List;

public record VideoStatisticsInformation(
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
    public VideoStatisticsInformation {
        view_dates = List.copyOf(view_dates);
    }
}
