package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record CommentInformation(
        int comment_id,
        int user_id,
        int father_comment_id,
        int likes,
        String textt
) {}