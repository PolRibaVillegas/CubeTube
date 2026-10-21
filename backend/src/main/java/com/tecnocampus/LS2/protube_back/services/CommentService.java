package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CommentService {

    public CommentInformation createComment(CommentCommand commentCommand) {
        return null;
    }

    public CommentInformation likeComment(int user_id, int comment_id) {
        return null;
    }

    public CommentInformation replyToComment(int user_id, int parent_comment_id, String content) {
        return null;
    }

    public List<CommentInformation> getCommentsByVideo(int video_id) {
        return null;
    }
}