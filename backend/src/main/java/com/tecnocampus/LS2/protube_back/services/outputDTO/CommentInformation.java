package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record CommentInformation(
        String comment_id,
        String user_id,
        String video_id,
        String content
) {}