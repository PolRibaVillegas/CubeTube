package com.tecnocampus.LS2.protube_back.services.inputDTO;

public record VideoCommand(
        String title,
        String description,
        String url,
        double duration,
        String author,
        String thumbnailUrl
) {
}
