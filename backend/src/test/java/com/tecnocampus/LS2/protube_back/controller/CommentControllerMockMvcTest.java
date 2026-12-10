package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.CommentService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class CommentControllerMockMvcTest {

    private static final CommentInformation COMMENT =
            new CommentInformation(3, 42, -1, 2, "Nice video", "Ada", 123L);

    @Mock
    private CommentService commentService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new CommentController(commentService)).build();
    }

    @Test
    void createCommentRequiresTheSessionUserAndReturnsCreatedComment() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        when(commentService.createComment(org.mockito.ArgumentMatchers.any())).thenReturn(COMMENT);

        mockMvc.perform(post("/api/comments")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"video_id":7,"user_id":42,"father_comment_id":-1,"text":"Nice video"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.textt").value("Nice video"));

        verify(commentService).createComment(
                new com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand(7, 42, -1, "Nice video")
        );
    }

    @Test
    void createCommentRejectsMissingOrMismatchedSessionUsers() throws Exception {
        mockMvc.perform(post("/api/comments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"video_id":7,"user_id":42,"father_comment_id":-1,"text":"Nice video"}
                                """))
                .andExpect(status().isUnauthorized());

        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 13);
        mockMvc.perform(post("/api/comments")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"video_id":7,"user_id":42,"father_comment_id":-1,"text":"Nice video"}
                                """))
                .andExpect(status().isForbidden());
    }

    @Test
    void likesAndRepliesRequireMatchingAuthenticatedUsers() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        when(commentService.likeComment(7, 42, 3)).thenReturn(COMMENT);
        when(commentService.replyToComment(7, 42, 3, "Reply")).thenReturn(COMMENT);

        mockMvc.perform(put("/api/comments/likeComment")
                        .session(session)
                        .param("video_id", "7")
                        .param("user_id", "42")
                        .param("comment_id", "3"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.comment_id").value(3));
        mockMvc.perform(post("/api/comments/replyComment")
                        .session(session)
                        .param("video_id", "7")
                        .param("user_id", "42")
                        .param("parent_comment_id", "3")
                        .param("content", "Reply"))
                .andExpect(status().isCreated());

        mockMvc.perform(put("/api/comments/likeComment")
                        .param("video_id", "7")
                        .param("user_id", "42")
                        .param("comment_id", "3"))
                .andExpect(status().isUnauthorized());
        verify(commentService).likeComment(7, 42, 3);
        verify(commentService).replyToComment(7, 42, 3, "Reply");
    }

    @Test
    void listsCommentsWithTheOptionalSessionUser() throws Exception {
        when(commentService.getCommentsByVideo(7, null)).thenReturn(List.of(COMMENT));

        mockMvc.perform(get("/api/comments/video/7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].author").value("Ada"));

        verify(commentService).getCommentsByVideo(7, null);
    }
}
