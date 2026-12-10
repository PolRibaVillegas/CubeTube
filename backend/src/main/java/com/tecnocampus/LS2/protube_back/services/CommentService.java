package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class CommentService {

    private final Path storeDirectory;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;

    public CommentService(
            String storeDirectory,
            ObjectMapper objectMapper
    ) {
        this(storeDirectory, objectMapper, null);
    }

    @Autowired
    public CommentService(
            @Value("${pro_tube.store.dir}") String storeDirectory,
            ObjectMapper objectMapper,
            UserRepository userRepository
    ) {
        this.storeDirectory = Path.of(storeDirectory);
        this.objectMapper = objectMapper;
        this.userRepository = userRepository;
    }

    public synchronized CommentInformation createComment(CommentCommand commentCommand) {
        if (commentCommand == null || commentCommand.text() == null || commentCommand.text().isBlank()) {
            throw new IllegalArgumentException("Comment text is required");
        }
        Path metadataFile = metadataFile(commentCommand.video_id());
        try {
            ObjectNode metadata = (ObjectNode) objectMapper.readTree(metadataFile.toFile());
            ObjectNode meta = (ObjectNode) metadata.path("meta");
            ArrayNode comments = meta.withArray("comments");
            int commentId = comments.size();
            ObjectNode comment = comments.addObject();
            comment.put("comment_id", commentId);
            comment.put("user_id", commentCommand.user_id());
            comment.put("father_comment_id", -1);
            comment.put("text", commentCommand.text().trim());
            comment.put("author", resolveAuthorName(commentCommand.user_id()));
            comment.put("timestamp", Instant.now().getEpochSecond());
            comment.put("like_count", 0);
            comment.putArray("liked_by_users");
            objectMapper.writeValue(metadataFile.toFile(), metadata);
            return commentInformation(comment, commentId, commentCommand.user_id());
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to save comment", exception);
        }
    }

    public synchronized CommentInformation likeComment(int videoId, int userId, int commentId) {
        Path metadataFile = metadataFile(videoId);
        try {
            ObjectNode metadata = (ObjectNode) objectMapper.readTree(metadataFile.toFile());
            ObjectNode meta = (ObjectNode) metadata.path("meta");
            ArrayNode comments = meta.withArray("comments");
            if (commentId < 0 || commentId >= comments.size()) {
                throw new IllegalArgumentException("Comment not found");
            }
            ObjectNode comment = (ObjectNode) comments.get(commentId);
            ArrayNode likedBy = comment.withArray("liked_by_users");
            Set<Integer> likedUserIds = likedUserIds(likedBy);
            int storedLikeCount = Math.max(0, comment.path("like_count").asInt(0));
            int historicalLikes = Math.max(0, storedLikeCount - likedUserIds.size());

            if (!likedUserIds.remove(userId)) likedUserIds.add(userId);

            likedBy.removeAll();
            likedUserIds.forEach(likedBy::add);
            int likes = historicalLikes + likedUserIds.size();
            comment.put("like_count", likes);
            objectMapper.writeValue(metadataFile.toFile(), metadata);
            return commentInformation(comment, commentId, userId);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to update comment like", exception);
        }
    }

    public synchronized CommentInformation replyToComment(int videoId, int userId, int parentCommentId, String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("Reply text is required");
        }
        Path metadataFile = metadataFile(videoId);
        try {
            ObjectNode metadata = (ObjectNode) objectMapper.readTree(metadataFile.toFile());
            ObjectNode meta = (ObjectNode) metadata.path("meta");
            ArrayNode comments = meta.withArray("comments");
            if (parentCommentId < 0 || parentCommentId >= comments.size()) {
                throw new IllegalArgumentException("Parent comment not found");
            }
            int commentId = comments.size();
            ObjectNode comment = comments.addObject();
            comment.put("comment_id", commentId);
            comment.put("user_id", userId);
            comment.put("father_comment_id", parentCommentId);
            comment.put("text", content.trim());
            comment.put("author", resolveAuthorName(userId));
            comment.put("timestamp", Instant.now().getEpochSecond());
            comment.put("like_count", 0);
            comment.putArray("liked_by_users");
            objectMapper.writeValue(metadataFile.toFile(), metadata);
            return commentInformation(comment, commentId);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to save reply", exception);
        }
    }

    public List<CommentInformation> getCommentsByVideo(int videoId) {
        return getCommentsByVideo(videoId, null);
    }

    public List<CommentInformation> getCommentsByVideo(int videoId, Integer currentUserId) {
        Path metadataFile = metadataFile(videoId);

        try {
            JsonNode metadata = objectMapper.readTree(metadataFile.toFile());
            JsonNode comments = metadata.path("meta").path("comments");
            if (!comments.isArray()) {
                return List.of();
            }

            List<CommentInformation> result = new ArrayList<>();
            for (int index = 0; index < comments.size(); index++) {
                JsonNode comment = comments.get(index);
                result.add(commentInformation(comment, index, currentUserId));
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

    private Path metadataFile(int videoId) {
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new IllegalArgumentException("Video not found");
        }
        return metadataFile;
    }

    private String resolveAuthorName(int userId) {
        if (userRepository != null) {
            return userRepository.findById(userId)
                    .map(user -> user.getUsername())
                    .orElse("Usuario " + userId);
        }
        return "Usuario " + userId;
    }

    private String resolveAvatarUrl(int userId) {
        if (userRepository == null) return null;
        return userRepository.findById(userId)
                .map(com.tecnocampus.LS2.protube_back.domain.User::getAvatarUrl)
                .orElse(null);
    }

    private CommentInformation commentInformation(JsonNode comment, int fallbackId) {
        return commentInformation(comment, fallbackId, null);
    }

    private CommentInformation commentInformation(JsonNode comment, int fallbackId, Integer currentUserId) {
        int commentUserId = comment.path("user_id").asInt(-1);
        JsonNode likedByUsers = comment.path("liked_by_users");
        int likes = Math.max(
                Math.max(0, comment.path("like_count").asInt(0)),
                likedUserIds(likedByUsers).size()
        );
        boolean likedByCurrentUser = currentUserId != null
                && likedByUsers.isArray()
                && containsUser(likedByUsers, currentUserId);
        return new CommentInformation(
                comment.path("comment_id").asInt(fallbackId),
                commentUserId,
                comment.path("father_comment_id").asInt(-1),
                likes,
                comment.path("text").asText(""),
                comment.path("author").asText("Usuario"),
                comment.path("timestamp").asLong(0),
                resolveAvatarUrl(commentUserId),
                likedByCurrentUser
        );
    }

    private Set<Integer> likedUserIds(JsonNode userIds) {
        Set<Integer> uniqueUserIds = new LinkedHashSet<>();
        if (userIds.isArray()) {
            for (JsonNode storedUserId : userIds) {
                int userId = storedUserId.asInt(-1);
                if (userId >= 0) uniqueUserIds.add(userId);
            }
        }
        return uniqueUserIds;
    }

    private boolean containsUser(JsonNode userIds, int userId) {
        for (JsonNode storedUserId : userIds) {
            if (storedUserId.asInt(-1) == userId) return true;
        }
        return false;
    }
}