package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record CommentInformation(
        int comment_id,
        int user_id,
        int father_comment_id,
        int likes,
        String textt,
        String author,
        long timestamp,
        String avatar_url,
        boolean liked_by_current_user
) {
    public CommentInformation(
            int comment_id,
            int user_id,
            int father_comment_id,
            int likes,
            String textt,
            String author,
            long timestamp,
            String avatar_url
    ) {
        this(comment_id, user_id, father_comment_id, likes, textt, author, timestamp, avatar_url, false);
    }

    public CommentInformation(
            int comment_id,
            int user_id,
            int father_comment_id,
            int likes,
            String textt,
            String author,
            long timestamp
    ) {
        this(comment_id, user_id, father_comment_id, likes, textt, author, timestamp, null, false);
    }

    public CommentInformation(
            int comment_id,
            int user_id,
            int father_comment_id,
            int likes,
            String textt
    ) {
        this(comment_id, user_id, father_comment_id, likes, textt, "", 0, null, false);
    }
}