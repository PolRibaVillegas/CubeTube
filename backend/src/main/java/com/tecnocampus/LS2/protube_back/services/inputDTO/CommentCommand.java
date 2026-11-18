package com.tecnocampus.LS2.protube_back.services.inputDTO;

public record CommentCommand(
        int video_id,
        int user_id,
        int father_comment_id,
        String text
) {}