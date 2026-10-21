package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record VideosInformation(
        String video_id,
        String title,
        String description,
        String url,
        int views,
        int likes
) {}