package com.tecnocampus.LS2.protube_back.services;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    public Object createComment(int user_id, int video_id, String content) {
    return null;
    //TODO
    }

    public Object likeComment(int user_id, int comment_id) {
        return null;
        //TODO
    }

    public Object replyToComment(int user_id, int parent_comment_id, String content) {
        return null;
        //TODO
    }

    public List<Object> getCommentsByVideo(int video_id) {
        return null;
        //TODO
    }
}
