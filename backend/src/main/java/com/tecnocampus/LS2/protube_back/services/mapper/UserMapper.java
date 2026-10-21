package com.tecnocampus.LS2.protube_back.services.mapper;

import com.tecnocampus.LS2.protube_back.domain.Comment;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;

public class CommentMapper {

    public static Comment inputToDomain(CommentCommand commentCommand) {
        return new Comment(commentCommand.user_id(), commentCommand.video_id(), commentCommand.content());
    }

    public static CommentInformation outputToInformation(Comment comment) {
        return new CommentInformation(
                String.valueOf(comment.getComment_id()),
                String.valueOf(comment.getUser_id()),
                String.valueOf(comment.getVideo_id()),
                comment.getContent()
        );
    }
}