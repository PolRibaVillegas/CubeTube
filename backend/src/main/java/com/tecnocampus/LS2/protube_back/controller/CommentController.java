package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;


@RestController
@RequestMapping("/api/users")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
    this.commentService = commentService;
    }


}
