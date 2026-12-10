package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CommentServiceTest {

    @Test
    void shouldReadCommentsFromVideoMetadata(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "text": "Great video",
                        "author": "viewer42",
                        "timestamp": 1790785620,
                        "like_count": 3
                      }
                    ]
                  }
                }
                """);

        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(
                List.of(new CommentInformation(
                        0, -1, -1, 3, "Great video", "viewer42", 1790785620
                )),
                commentService.getCommentsByVideo(7)
        );
    }

    @Test
    void shouldExposeOnlyTheCurrentUsersCommentLikeState(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "comment_id": 0,
                        "user_id": 8,
                        "text": "Liked by the current user",
                        "like_count": 2,
                        "liked_by_users": [42, 84]
                      },
                      {
                        "comment_id": 1,
                        "user_id": 9,
                        "text": "Not liked by the current user",
                        "like_count": 1,
                        "liked_by_users": [84]
                      }
                    ]
                  }
                }
                """);

        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        List<CommentInformation> comments = commentService.getCommentsByVideo(7, 42);
        assertEquals(true, comments.get(0).liked_by_current_user());
        assertEquals(false, comments.get(1).liked_by_current_user());
        assertEquals(
                List.of(false, false),
                commentService.getCommentsByVideo(7).stream()
                        .map(CommentInformation::liked_by_current_user)
                        .toList()
        );
    }

    @Test
    void shouldReturnEmptyListWhenMetadataHasNoComments(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {}
                }
                """);

        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(List.of(), commentService.getCommentsByVideo(7));
    }

    @Test
    void shouldCreateCommentsWithResolvedUserDetails(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {"id":7,"meta":{}}
                """);
        User user = new User("Ada", "password", "ada@example.test");
        user.setAvatarUrl("avatar-data");
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById(42)).thenReturn(Optional.of(user));
        CommentService commentService = new CommentService(
                storeDirectory.toString(), new ObjectMapper(), userRepository
        );

        CommentInformation created = commentService.createComment(
                new CommentCommand(7, 42, -1, "  A useful comment  ")
        );

        assertEquals(0, created.comment_id());
        assertEquals("A useful comment", created.textt());
        assertEquals("Ada", created.author());
        assertEquals("avatar-data", created.avatar_url());
        assertFalse(created.liked_by_current_user());
        assertEquals(1, commentService.getCommentsByVideo(7).size());
    }

    @Test
    void shouldToggleCommentLikesAndReturnTheCurrentUsersState(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "comment_id": 0,
                        "user_id": 42,
                        "father_comment_id": -1,
                        "text": "Comment",
                        "author": "Ada",
                        "like_count": 1,
                        "liked_by_users": [42]
                      }
                    ]
                  }
                }
                """);
        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        CommentInformation unliked = commentService.likeComment(7, 42, 0);
        CommentInformation liked = commentService.likeComment(7, 84, 0);

        assertEquals(0, unliked.likes());
        assertFalse(unliked.liked_by_current_user());
        assertEquals(1, liked.likes());
        assertTrue(liked.liked_by_current_user());
    }

    @Test
    void shouldPreserveHistoricalLikeCountWhenTogglingLikes(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "comment_id": 0,
                        "user_id": 42,
                        "father_comment_id": -1,
                        "text": "Comment with historical likes",
                        "like_count": 20,
                        "liked_by_users": []
                      }
                    ]
                  }
                }
                """);
        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        CommentInformation liked = commentService.likeComment(7, 84, 0);

        assertEquals(21, liked.likes());
        assertTrue(liked.liked_by_current_user());
        assertEquals(21, commentService.getCommentsByVideo(7).get(0).likes());

        CommentInformation unliked = commentService.likeComment(7, 84, 0);

        assertEquals(20, unliked.likes());
        assertFalse(unliked.liked_by_current_user());
        assertEquals(20, commentService.getCommentsByVideo(7).get(0).likes());
    }

    @Test
    void shouldKeepLikeCountsConsistentForRepliesAndDistinctUsers(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "comment_id": 0,
                        "user_id": 42,
                        "father_comment_id": -1,
                        "text": "Parent",
                        "like_count": 0,
                        "liked_by_users": []
                      },
                      {
                        "comment_id": 1,
                        "user_id": 84,
                        "father_comment_id": 0,
                        "text": "Reply",
                        "like_count": 0,
                        "liked_by_users": []
                      }
                    ]
                  }
                }
                """);
        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        CommentInformation firstLike = commentService.likeComment(7, 42, 1);
        CommentInformation secondLike = commentService.likeComment(7, 84, 1);
        CommentInformation firstUnlike = commentService.likeComment(7, 42, 1);

        assertEquals(1, firstLike.likes());
        assertEquals(2, secondLike.likes());
        assertEquals(1, firstUnlike.likes());
        assertFalse(firstUnlike.liked_by_current_user());
        assertEquals(1, commentService.getCommentsByVideo(7).get(1).likes());
    }

    @Test
    void shouldNotLoseConcurrentLikesFromDifferentUsers(@TempDir Path storeDirectory) throws Exception {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {"id":7,"meta":{"comments":[{"comment_id":0,"like_count":0,"liked_by_users":[]}]}}
                """);
        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        try (var executor = Executors.newFixedThreadPool(8)) {
            var requests = IntStream.rangeClosed(1, 20)
                    .mapToObj(userId -> executor.submit(() -> commentService.likeComment(7, userId, 0)))
                    .toList();
            for (var result : requests) result.get();
        }

        assertEquals(20, commentService.getCommentsByVideo(7).get(0).likes());
    }

    @Test
    void shouldAddAReplyToAnExistingComment(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "meta": {
                    "comments": [
                      {
                        "comment_id": 0,
                        "user_id": 42,
                        "father_comment_id": -1,
                        "text": "Parent",
                        "author": "Ada"
                      }
                    ]
                  }
                }
                """);
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById(84)).thenReturn(Optional.of(
                new User("Grace", "password", "grace@example.test")
        ));
        CommentService commentService = new CommentService(
                storeDirectory.toString(), new ObjectMapper(), userRepository
        );

        CommentInformation reply = commentService.replyToComment(7, 84, 0, "  A reply  ");

        assertEquals(1, reply.comment_id());
        assertEquals(0, reply.father_comment_id());
        assertEquals("A reply", reply.textt());
        assertEquals("Grace", reply.author());
    }

    @Test
    void shouldRejectBlankCommentsAndInvalidReplyParents(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {"id":7,"meta":{"comments":[]}}
                """);
        CommentService commentService = new CommentService(storeDirectory.toString(), new ObjectMapper());

        assertThrows(IllegalArgumentException.class,
                () -> commentService.createComment(new CommentCommand(7, 42, -1, " ")));
        assertThrows(IllegalArgumentException.class,
                () -> commentService.replyToComment(7, 42, 0, "Reply"));
        assertThrows(IllegalArgumentException.class,
                () -> commentService.likeComment(7, 42, 0));
    }
}
