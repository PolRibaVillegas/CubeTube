package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.stream.Stream;

@Service
public class VideoCatalogImportService {

    private static final Logger LOG = LoggerFactory.getLogger(VideoCatalogImportService.class);

    private final Path storeDirectory;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;
    private final ChannelRepository channelRepository;

    public VideoCatalogImportService(
            @Value("${pro_tube.store.dir}") String storeDirectory,
            ObjectMapper objectMapper,
            UserRepository userRepository,
            ChannelRepository channelRepository
    ) {
        this.storeDirectory = Path.of(storeDirectory);
        this.objectMapper = objectMapper;
        this.userRepository = userRepository;
        this.channelRepository = channelRepository;
    }

    @Transactional
    public void synchronizeVideosWithChannels() {
        if (!Files.isDirectory(storeDirectory)) {
            throw new IllegalStateException(
                    "Video store directory does not exist or is not a directory: " + storeDirectory
            );
        }

        try (Stream<Path> files = Files.list(storeDirectory)) {
            files
                    .filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString().endsWith(".json"))
                    .filter(path -> !path.getFileName().toString().endsWith("_tmp.info.json"))
                    .sorted()
                    .forEach(this::synchronizeVideo);
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to read video store directory: " + storeDirectory,
                    exception
            );
        }
    }

    @Transactional
    public void synchronizeLegacyCommentAuthors() {
        if (!Files.isDirectory(storeDirectory)) {
            LOG.warn("Skipping legacy comment author synchronization; video store is unavailable: {}", storeDirectory);
            return;
        }

        try (Stream<Path> files = Files.list(storeDirectory)) {
            files
                    .filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString().endsWith(".json"))
                    .filter(path -> !path.getFileName().toString().endsWith("_tmp.info.json"))
                    .sorted()
                    .forEach(metadataFile -> synchronizeCommentAuthors(readMetadata(metadataFile), metadataFile));
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to read video store directory: " + storeDirectory,
                    exception
            );
        }
    }

    private void synchronizeVideo(Path metadataFile) {
        JsonNode metadata = readMetadata(metadataFile);
        int videoId = requiredInteger(metadata, "id", metadataFile);
        String username = requiredText(metadata, "user", metadataFile);

        User user = userRepository.findByUsernameIgnoreCase(username);
        if (user == null) {
            user = createImportedUser(username);
            LOG.info("Created imported user '{}' for video {}", username, videoId);
        }

        Channel channel = user.getChannel();
        if (channel == null) {
            user.ensureChannel();
            user = userRepository.save(user);
            channel = user.getChannel();
        }

        if (!channel.getVideos().contains(videoId)) {
            channel.addVideo(videoId);
            channelRepository.save(channel);
            LOG.info("Associated video {} with channel {}", videoId, channel.getChannel_id());
        }
    }

    private User createImportedUser(String username) {
        User user = new User(username, true);
        channelRepository.save(user.getChannel());
        return userRepository.save(user);
    }

    private void synchronizeCommentAuthors(JsonNode metadata, Path metadataFile) {
        JsonNode comments = metadata.path("meta").path("comments");
        if (comments.isMissingNode() || comments.isNull()) {
            return;
        }
        if (!comments.isArray() || !(metadata instanceof ObjectNode metadataObject)) {
            throw new IllegalStateException("Video comments must be stored as an array in " + metadataFile);
        }

        boolean updated = false;
        for (JsonNode commentNode : comments) {
            if (!(commentNode instanceof ObjectNode comment)) {
                throw new IllegalStateException("Video comments must be objects in " + metadataFile);
            }
            String author = comment.path("author").asText("").trim();
            if (author.isEmpty()) {
                continue;
            }

            User commentUser = null;
            int commentUserId = comment.path("user_id").asInt(-1);
            if (commentUserId > 0) {
                commentUser = userRepository.findById(commentUserId).orElse(null);
            }
            if (commentUser == null) {
                commentUser = userRepository.findByUsernameIgnoreCase(author);
                if (commentUser == null) {
                    commentUser = createImportedUser(author);
                    LOG.info("Created imported user '{}' for a legacy comment", author);
                } else if (commentUser.getChannel() == null) {
                    commentUser.ensureChannel();
                    commentUser = userRepository.save(commentUser);
                }
                if (commentUserId != commentUser.getUser_id()) {
                    comment.put("user_id", commentUser.getUser_id());
                    updated = true;
                }
            } else if (commentUser.getChannel() == null) {
                commentUser.ensureChannel();
                userRepository.save(commentUser);
            }
        }

        if (updated) {
            try {
                objectMapper.writeValue(metadataFile.toFile(), metadataObject);
            } catch (IOException exception) {
                throw new IllegalStateException(
                        "Unable to update legacy comment authors in " + metadataFile,
                        exception
                );
            }
        }
    }

    private JsonNode readMetadata(Path metadataFile) {
        try {
            return objectMapper.readTree(metadataFile.toFile());
        } catch (IOException | RuntimeException exception) {
            LOG.error("Unable to parse video metadata file {}", metadataFile, exception);
            throw new IllegalStateException(
                    "Unable to parse video metadata file: " + metadataFile,
                    exception
            );
        }
    }

    private String requiredText(JsonNode metadata, String field, Path metadataFile) {
        JsonNode value = metadata.get(field);
        if (value == null || value.isNull() || value.asText().isBlank()) {
            throw new IllegalArgumentException(
                    "Missing required field '" + field + "' in " + metadataFile
            );
        }
        return value.asText();
    }

    private int requiredInteger(JsonNode metadata, String field, Path metadataFile) {
        String value = requiredText(metadata, field, metadataFile);
        try {
            return Integer.parseInt(value);
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException(
                    "Field '" + field + "' must be an integer in " + metadataFile,
                    exception
            );
        }
    }
}
