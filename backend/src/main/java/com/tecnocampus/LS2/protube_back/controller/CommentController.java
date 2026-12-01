package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

import java.util.List;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    // 1. As a registered user, I want to comment on a video's comment section
    @PostMapping
    public ResponseEntity<CommentInformation> createComment(
            @RequestBody CommentCommand commentCommand,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (commentCommand.user_id() != userId) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.status(HttpStatus.CREATED).body(commentService.createComment(commentCommand));
    }

    // 2. As a registered user, I want to like a comment
    @PutMapping("/likeComment")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<CommentInformation> likeComment(
            @RequestParam int video_id,
            @RequestParam int user_id,
            @RequestParam int comment_id,
            HttpSession session
    ) {
        Integer sessionUserId = (Integer) session.getAttribute("userId");
        if (sessionUserId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (sessionUserId != user_id) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.ok(commentService.likeComment(video_id, user_id, comment_id));
    }

    // 3. As a registered user, I want to reply to a comment
    @PostMapping("/replyComment")
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<CommentInformation> replyToComment(
            @RequestParam int video_id,
            @RequestParam int user_id,
            @RequestParam int parent_comment_id,
            @RequestParam String content,
            HttpSession session
    ) {
        Integer sessionUserId = (Integer) session.getAttribute("userId");
        if (sessionUserId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (sessionUserId != user_id) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(commentService.replyToComment(video_id, user_id, parent_comment_id, content));
    }

    // 4. As a user, I want to see the interactions between users in comments
    @GetMapping("/video/{video_id}")
    @ResponseStatus(HttpStatus.OK)
    public List<CommentInformation> getCommentsByVideo(@PathVariable int video_id, HttpSession session) {
        return commentService.getCommentsByVideo(video_id, (Integer) session.getAttribute("userId"));
    }
}