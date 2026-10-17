package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/users")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
    this.commentService = commentService;
    }

    // 1. As a registered user, I want to comment on a video's comment section
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Object createComment(@RequestParam int user_id,
                                @RequestParam int video_id,
                                @RequestParam String content) {
        return commentService.createComment(user_id, video_id, content);
    }

    // 2. As a registered user, I want to like a comment
    @PutMapping("/like")
    @ResponseStatus(HttpStatus.OK)
    public Object likeComment(@RequestParam int user_id,
                              @RequestParam int comment_id) {
        return commentService.likeComment(user_id, comment_id);
    }
}

