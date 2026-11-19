package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record VideosInformation(
        String video_id,
        String title,
        String description,
        String url,
        String thumbnail_url,
        double duration,
        int views,
        int likes
) {
    public VideosInformation(
            String video_id,
            String title,
            String description,
            String url,
            double duration,
            int views,
            int likes
    ) {
        this(video_id, title, description, url, null, duration, views, likes);
    }
}