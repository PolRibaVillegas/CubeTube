package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.stream.Stream;

@Service
public class VideoService {

    private static final Logger LOG = LoggerFactory.getLogger(VideoService.class);

    private final Path storeDirectory;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;

    @Autowired
    public VideoService(
            @Value("${pro_tube.store.dir}") String storeDirectory,
            ObjectMapper objectMapper,
            UserRepository userRepository
    ) {
        this.storeDirectory = Path.of(storeDirectory);
        this.objectMapper = objectMapper;
        this.userRepository = userRepository;
    }

    public VideoService(String storeDirectory, ObjectMapper objectMapper) {
        this(storeDirectory, objectMapper, null);
    }

    public List<VideosInformation> getVideos() {
        if (!Files.isDirectory(storeDirectory)) {
            throw new IllegalStateException(
                    "Video store directory does not exist or is not a directory: " + storeDirectory
            );
        }

        try (Stream<Path> files = Files.list(storeDirectory)) {
            return files
                    .filter(Files::isRegularFile)
                    .filter(path -> path.getFileName().toString().endsWith(".json"))
                    .filter(path -> !path.getFileName().toString().endsWith("_tmp.info.json"))
                    .sorted()
                    .map(this::readVideoMetadata)
                    .toList();
        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Unable to read video store directory: " + storeDirectory,
                    exception
            );
        }
    }

    private VideosInformation readVideoMetadata(Path metadataFile) {
        try {
            JsonNode metadata = objectMapper.readTree(metadataFile.toFile());
            String id = requiredText(metadata, "id", metadataFile);
            JsonNode meta = metadata.path("meta");

            return new VideosInformation(
                    id,
                    requiredText(metadata, "title", metadataFile),
                    meta.path("description").asText(""),
                    "/media/" + id + ".mp4",
                    metadata.path("duration").asDouble(0),
                    meta.path("view_count").asInt(0),
                    meta.path("like_count").asInt(0)
            );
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

    public VideosInformation getVideoStatistics(int user_id, int video_id) {
        return null;
    }

    public VideoCreatorInformation getVideoCreator(String videoId) {
        if (userRepository == null) {
            return null;
        }
        return userRepository.findAll().stream()
                .filter(user -> user.getChannel() != null)
                .filter(user -> user.getChannel().getVideos().stream()
                        .map(String::valueOf)
                        .anyMatch(videoId::equals))
                .findFirst()
                .map(this::toCreatorInformation)
                .orElse(null);
    }

    private VideoCreatorInformation toCreatorInformation(User user) {
        Channel channel = user.getChannel();
        return new VideoCreatorInformation(
                String.valueOf(user.getUser_id()),
                String.valueOf(channel.getChannel_id()),
                user.getUsername()
        );
    }

    public List<VideosInformation> searchVideos(String query) {
        return List.of();
    }
}