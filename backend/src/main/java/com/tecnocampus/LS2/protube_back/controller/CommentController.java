package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;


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
    @PutMapping("/likeComment")
    @ResponseStatus(HttpStatus.OK)
    public Object likeComment(@RequestParam int user_id,
                              @RequestParam int comment_id) {
        return commentService.likeComment(user_id, comment_id);
    }

    // 3. As a registered user, I want to reply to a comment
    @PostMapping("/replyComment")
    @ResponseStatus(HttpStatus.CREATED)
    public Object replyToComment(@RequestParam int user_id,
                                 @RequestParam int parent_comment_id,
                                 @RequestParam String content) {
        return commentService.replyToComment(user_id, parent_comment_id, content);
    }
    // 4. As a user, I want to see the interactions between users in comments
    @GetMapping("/video/{video_id}")
    @ResponseStatus(HttpStatus.OK)
    public List<Object> getCommentsByVideo(@PathVariable int video_id) {
        return commentService.getCommentsByVideo(video_id);
    }
}

