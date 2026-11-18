package com.tecnocampus.LS2.protube_back.services.mapper;


import com.tecnocampus.LS2.protube_back.domain.Comment;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;

public class CommentMapper {
    public static Comment inputToDomain(CommentCommand commentCommand) {
        return new Comment(commentCommand.text(), commentCommand.user_id(), commentCommand.father_comment_id());
    }

    public static CommentInformation outputToInformation(Comment comment) {
        return new CommentInformation(
                comment.getComment_id(),
                comment.getUser_id(),
                comment.getFather_comment_id(),
                comment.getLikes(),
                comment.getText(),
                "",
                0,
                null
        );
    }
}
