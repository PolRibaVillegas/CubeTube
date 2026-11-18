package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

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
}
