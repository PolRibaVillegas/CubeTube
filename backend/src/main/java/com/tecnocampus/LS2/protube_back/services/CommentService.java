package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Service
public class CommentService {

    private final Path storeDirectory;
    private final ObjectMapper objectMapper;

    public CommentService(
            @Value("${pro_tube.store.dir}") String storeDirectory,
            ObjectMapper objectMapper
    ) {
        this.storeDirectory = Path.of(storeDirectory);
        this.objectMapper = objectMapper;
    }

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
        Path metadataFile = storeDirectory.resolve(video_id + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new IllegalStateException("Video metadata file does not exist: " + metadataFile);
        }

        try {
            JsonNode metadata = objectMapper.readTree(metadataFile.toFile());
            JsonNode comments = metadata.path("meta").path("comments");
            if (!comments.isArray()) {
                return List.of();
            }

            List<CommentInformation> result = new ArrayList<>();
            for (int index = 0; index < comments.size(); index++) {
                JsonNode comment = comments.get(index);
                result.add(new CommentInformation(
                        index,
                        -1,
                        -1,
                        comment.path("like_count").asInt(0),
                        requiredText(comment, "text", metadataFile),
                        requiredText(comment, "author", metadataFile),
                        comment.path("timestamp").asLong(0)
                ));
            }
            return result;
        } catch (IOException | RuntimeException exception) {
            throw new IllegalStateException(
                    "Unable to read comments from video metadata file: " + metadataFile,
                    exception
            );
        }
    }

    private String requiredText(JsonNode comment, String field, Path metadataFile) {
        JsonNode value = comment.get(field);
        if (value == null || value.isNull() || value.asText().isBlank()) {
            throw new IllegalArgumentException(
                    "Missing required comment field '" + field + "' in " + metadataFile
            );
        }
        return value.asText();
    }
}