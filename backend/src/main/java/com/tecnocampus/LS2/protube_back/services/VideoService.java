package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.VideoCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoLikeInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoStatisticsInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.RandomVideosInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Set;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Stream;

@Service
public class VideoService {

    private static final Logger LOG = LoggerFactory.getLogger(VideoService.class);
    private static final int RANDOM_VIDEO_BATCH_SIZE = 8;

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

    public VideosInformation createVideo(VideoCommand command, Integer authenticatedUserId) {
        if (command == null || command.title() == null || command.title().isBlank()
                || command.url() == null || command.url().isBlank()
                || command.duration() < 0) {
            throw new IllegalArgumentException("Video title, URL and a non-negative duration are required");
        }
        if (authenticatedUserId != null && !String.valueOf(authenticatedUserId).equals(command.author())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this channel");
        }
        if (authenticatedUserId != null && userRepository != null) {
            User user = userRepository.findById(authenticatedUserId).orElse(null);
            if (user == null || user.getChannel() == null) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not own this channel");
            }
        }
        if (!Files.isDirectory(storeDirectory)) {
            throw new IllegalStateException(
                    "Video store directory does not exist or is not a directory: " + storeDirectory
            );
        }

        String id = nextVideoId();
        Path metadataFile = storeDirectory.resolve(id + ".json");
        ObjectNode metadata = objectMapper.createObjectNode();
        metadata.put("id", id);
        metadata.put("title", command.title());
        metadata.put("duration", command.duration());
        metadata.put("url", command.url());
        if (command.thumbnailUrl() != null && !command.thumbnailUrl().isBlank()) {
            metadata.put("thumbnail_url", command.thumbnailUrl());
        }
        metadata.put("author", command.author() == null ? "" : command.author());
        ObjectNode meta = metadata.putObject("meta");
        meta.put("description", command.description() == null ? "" : command.description());
        meta.put("view_count", 0);
        meta.put("like_count", 0);

        try {
            objectMapper.writeValue(metadataFile.toFile(), metadata);
            addVideoToAuthor(command.author(), id);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to save video metadata", exception);
        }

        return new VideosInformation(
                id,
                command.title(),
                command.description() == null ? "" : command.description(),
                command.url(),
                command.thumbnailUrl(),
                command.duration(),
                0,
                0
        );
    }

    public VideosInformation uploadVideo(
            MultipartFile file,
            String title,
            String description,
            String author,
            String durationText
    ) {
        return uploadVideo(file, null, title, description, author, durationText);
    }

    public VideosInformation uploadVideo(
            MultipartFile file,
            MultipartFile thumbnail,
            String title,
            String description,
            String author,
            String durationText
    ) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("A video file is required");
        }
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Video title is required");
        }
        if (!Files.isDirectory(storeDirectory)) {
            throw new IllegalStateException(
                    "Video store directory does not exist or is not a directory: " + storeDirectory
            );
        }

        validateUploadAuthor(author);
        String extension = supportedExtension(file);
        String thumbnailExtension = thumbnail == null || thumbnail.isEmpty()
                ? null
                : supportedThumbnailExtension(thumbnail);
        String id = nextVideoId();
        Path mediaFile = storeDirectory.resolve(id + extension);
        Path thumbnailFile = thumbnailExtension == null ? null : storeDirectory.resolve(id + ".thumb" + thumbnailExtension);
        Path metadataFile = storeDirectory.resolve(id + ".json");
        double duration = parseDuration(durationText);
        String mediaUrl = "/media/" + mediaFile.getFileName();
        String thumbnailUrl = thumbnailFile == null ? null : "/media/" + thumbnailFile.getFileName();

        try {
            file.transferTo(mediaFile);
            if (thumbnailFile != null) {
                thumbnail.transferTo(thumbnailFile);
            }
            writeMetadata(metadataFile, id, title, description, mediaUrl, thumbnailUrl, duration, author);
            addVideoToAuthor(author, id);
            return new VideosInformation(
                    id, title, description == null ? "" : description, mediaUrl, thumbnailUrl, duration, 0, 0
            );
        } catch (IOException | RuntimeException exception) {
            try {
                Files.deleteIfExists(mediaFile);
                if (thumbnailFile != null) {
                    Files.deleteIfExists(thumbnailFile);
                }
                Files.deleteIfExists(metadataFile);
            } catch (IOException cleanupException) {
                LOG.warn("Unable to clean up failed video upload {}", id, cleanupException);
            }
            if (exception instanceof IllegalArgumentException illegalArgumentException) {
                throw illegalArgumentException;
            }
            throw new IllegalStateException("Unable to save uploaded video", exception);
        }
    }

    private String supportedExtension(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null) {
            int dot = originalFilename.lastIndexOf('.');
            if (dot >= 0) {
                extension = originalFilename.substring(dot).toLowerCase(Locale.ROOT);
            }
        }
        if (!List.of(".mp4", ".webm", ".ogg", ".mov").contains(extension)) {
            throw new IllegalArgumentException("Unsupported video format. Use mp4, webm, ogg or mov");
        }
        return extension;
    }

    private String supportedThumbnailExtension(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null) {
            int dot = originalFilename.lastIndexOf('.');
            if (dot >= 0) {
                extension = originalFilename.substring(dot).toLowerCase(Locale.ROOT);
            }
        }
        if (!List.of(".png", ".jpg", ".jpeg", ".webp").contains(extension)) {
            throw new IllegalArgumentException("Unsupported thumbnail format. Use png, jpg, jpeg or webp");
        }
        return extension;
    }

    private double parseDuration(String durationText) {
        if (durationText == null || durationText.isBlank()) {
            return 0;
        }
        try {
            double duration = Double.parseDouble(durationText);
            if (duration < 0 || Double.isNaN(duration) || Double.isInfinite(duration)) {
                throw new NumberFormatException();
            }
            return duration;
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("Video duration must be a non-negative number", exception);
        }
    }

    private void writeMetadata(
            Path metadataFile,
            String id,
            String title,
            String description,
            String url,
            String thumbnailUrl,
            double duration,
            String author
    ) throws IOException {
        ObjectNode metadata = objectMapper.createObjectNode();
        metadata.put("id", id);
        metadata.put("title", title);
        metadata.put("duration", duration);
        metadata.put("url", url);
        if (thumbnailUrl != null && !thumbnailUrl.isBlank()) {
            metadata.put("thumbnail_url", thumbnailUrl);
        }
        metadata.put("author", author == null ? "" : author);
        ObjectNode meta = metadata.putObject("meta");
        meta.put("description", description == null ? "" : description);
        meta.put("view_count", 0);
        meta.put("like_count", 0);
        metadata.put("user", resolveAuthorName(author));
        objectMapper.writeValue(metadataFile.toFile(), metadata);
    }

    private void validateUploadAuthor(String author) {
        if (author == null || author.isBlank()) {
            throw new IllegalArgumentException("An author is required");
        }
        if (userRepository == null) {
            return;
        }
        try {
            User user = userRepository.findById(Integer.parseInt(author)).orElse(null);
            if (user == null || user.getChannel() == null) {
                throw new IllegalArgumentException("The author must be a registered user with a channel");
            }
        } catch (NumberFormatException exception) {
            throw new IllegalArgumentException("The author must be a registered user", exception);
        }
    }

    private String resolveAuthorName(String author) {
        if (userRepository == null || author == null || author.isBlank()) {
            return author == null ? "" : author;
        }
        try {
            User user = userRepository.findById(Integer.parseInt(author)).orElse(null);
            return user == null ? author : user.getUsername();
        } catch (NumberFormatException exception) {
            return author;
        }
    }

    private String nextVideoId() {
        int nextId = getVideos().stream()
                .map(VideosInformation::video_id)
                .mapToInt(this::parseVideoId)
                .max()
                .orElse(-1) + 1;
        return String.valueOf(nextId);
    }

    private int parseVideoId(String id) {
        try {
            return Integer.parseInt(id);
        } catch (NumberFormatException exception) {
            return -1;
        }
    }

    private void addVideoToAuthor(String author, String videoId) {
        if (userRepository == null || author == null || author.isBlank()) {
            return;
        }
        try {
            User user = userRepository.findById(Integer.parseInt(author)).orElse(null);
            if (user != null && user.getChannel() != null) {
                user.AddNewVideo(Integer.parseInt(videoId));
                userRepository.save(user);
            }
        } catch (NumberFormatException exception) {
            LOG.warn("Video author is not a numeric user id: {}", author);
        }
    }

    public int toggleVideoLike(String videoId, int userId) {
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Video not found");
        }
        try {
            ObjectNode metadata = (ObjectNode) objectMapper.readTree(metadataFile.toFile());
            ObjectNode meta = (ObjectNode) metadata.path("meta");
            ArrayNode likedBy = meta.withArray("liked_by_users");
            boolean removing = false;
            for (int index = 0; index < likedBy.size(); index++) {
                if (likedBy.get(index).asInt(-1) == userId) {
                    likedBy.remove(index);
                    removing = true;
                    break;
                }
            }
            if (!removing) likedBy.add(userId);
            int likeCount = Math.max(0, meta.path("like_count").asInt(0));
            likeCount = Math.max(0, likeCount + (removing ? -1 : 1));
            meta.put("like_count", likeCount);
            objectMapper.writeValue(metadataFile.toFile(), metadata);
            return likeCount;
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to update video like", exception);
        }
    }

    public VideoLikeInformation getVideoLikeInformation(String videoId, int userId) {
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Video not found");
        }
        try {
            JsonNode metadata = objectMapper.readTree(metadataFile.toFile());
            JsonNode meta = metadata.path("meta");
            JsonNode likedBy = meta.path("liked_by_users");
            if (!likedBy.isMissingNode() && !likedBy.isArray()) {
                throw new IllegalStateException("Video liked users must be stored as an array");
            }
            boolean liked = false;
            for (JsonNode likedByUser : likedBy) {
                if (likedByUser.asInt(-1) == userId) {
                    liked = true;
                    break;
                }
            }
            return new VideoLikeInformation(liked, Math.max(0, meta.path("like_count").asInt(0)));
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to read video like state", exception);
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
                    metadata.path("url").asText("/media/" + id + ".mp4"),
                    metadata.path("thumbnail_url").asText(null),
                    metadata.path("duration").asDouble(0),
                    Math.max(0, meta.path("view_count").asInt(0)),
                    Math.max(0, meta.path("like_count").asInt(0))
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

    public VideosInformation getVideo(String videoId) {
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Video not found");
        }
        return readVideoMetadata(metadataFile);
    }

    public synchronized VideoStatisticsInformation getVideoStatistics(String videoId) {
        VideosInformation video = getVideo(videoId);
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        try {
            JsonNode metadataNode = objectMapper.readTree(metadataFile.toFile());
            if (!(metadataNode instanceof ObjectNode metadata)) {
                throw new IllegalStateException("Video metadata must be a JSON object");
            }
            ObjectNode meta = metadata.with("meta");
            JsonNode viewDatesNode = meta.get("view_dates");
            if (viewDatesNode != null && !viewDatesNode.isArray()) {
                throw new IllegalStateException("Video view dates must be stored as an array");
            }
            backfillLegacyViewDates(metadataFile, metadata, meta, viewDatesNode);
            viewDatesNode = meta.get("view_dates");
            if (viewDatesNode == null) {
                viewDatesNode = objectMapper.createArrayNode();
            }
            List<LocalDate> viewDates = new ArrayList<>();
            for (JsonNode dateNode : viewDatesNode) {
                try {
                    viewDates.add(LocalDate.parse(dateNode.asText()));
                } catch (DateTimeParseException exception) {
                    throw new IllegalStateException("Video contains an invalid view date", exception);
                }
            }
            Map<String, Integer> legacyViewCountsByDate = new TreeMap<>();
            JsonNode legacyCountsNode = meta.path("legacy_view_counts_by_date");
            if (!legacyCountsNode.isMissingNode()) {
                if (!legacyCountsNode.isObject()) {
                    throw new IllegalStateException("Legacy view counts must be stored as an object");
                }
                legacyCountsNode.fields().forEachRemaining(entry -> {
                    int dailyCount = entry.getValue().asInt(-1);
                    if (dailyCount < 0) {
                        throw new IllegalStateException("Legacy daily view counts must not be negative");
                    }
                    legacyViewCountsByDate.put(entry.getKey(), dailyCount);
                });
            }
            return new VideoStatisticsInformation(
                    video.video_id(),
                    video.title(),
                    video.description(),
                    video.url(),
                    video.thumbnail_url(),
                    video.duration(),
                    Math.max(0, meta.path("view_count").asInt(video.views())),
                    Math.max(0, meta.path("like_count").asInt(video.likes())),
                    viewDates,
                    legacyViewCountsByDate,
                    meta.path("legacy_view_dates_backfilled").asBoolean(false)
            );
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to read video statistics", exception);
        }
    }

    private void backfillLegacyViewDates(
            Path metadataFile,
            ObjectNode metadata,
            ObjectNode meta,
            JsonNode viewDatesNode
    ) throws IOException {
        if (viewDatesNode != null && !viewDatesNode.isArray()) {
            return;
        }
        boolean alreadyBackfilled = meta.path("legacy_view_dates_backfilled").asBoolean(false);
        int viewCount = Math.max(0, meta.path("view_count").asInt(0));
        int likeCount = Math.max(0, meta.path("like_count").asInt(0));
        boolean hasDatedViews = viewDatesNode != null && !viewDatesNode.isEmpty();
        boolean importedVideo = hasImportedVideoMetadata(meta);
        if (!alreadyBackfilled && hasDatedViews && !importedVideo) {
            return;
        }
        boolean legacyVideo = alreadyBackfilled || importedVideo || (viewCount > 0 && !hasDatedViews);
        if (!legacyVideo) {
            return;
        }

        int realViewCount = viewDatesNode == null ? 0 : viewDatesNode.size();
        JsonNode likedByUsers = meta.path("liked_by_users");
        int realLikeCount = likedByUsers.isArray() ? likedByUsers.size() : 0;
        long legacyAggregateViews = Math.max(0, (long) viewCount - realViewCount);
        int currentLegacyLikes = Math.max(0, likeCount - realLikeCount);

        JsonNode legacyCountsNode = meta.path("legacy_view_counts_by_date");
        if (legacyCountsNode.isMissingNode()) {
            legacyCountsNode = meta.putObject("legacy_view_counts_by_date");
        }
        if (!(legacyCountsNode instanceof ObjectNode dailyCounts)) {
            throw new IllegalStateException("Legacy view counts must be stored as an object");
        }

        int legacyLikes;
        JsonNode legacyLikeSnapshot = meta.get("legacy_like_count_at_backfill");
        boolean updated = false;
        if (legacyLikeSnapshot == null || !legacyLikeSnapshot.canConvertToInt()) {
            legacyLikes = currentLegacyLikes;
        } else {
            legacyLikes = Math.max(0, legacyLikeSnapshot.asInt());
        }

        long existingLegacyViews = 0;
        var counts = dailyCounts.fields();
        while (counts.hasNext()) {
            JsonNode count = counts.next().getValue();
            int dailyCount = count.asInt(-1);
            if (dailyCount < 0) {
                throw new IllegalStateException("Legacy daily view counts must not be negative");
            }
            existingLegacyViews += dailyCount;
        }
        long minimumLegacyViews = Math.min(Integer.MAX_VALUE, (long) legacyLikes * 2);
        if (!alreadyBackfilled && legacyAggregateViews == 0 && minimumLegacyViews == 0
                && existingLegacyViews == 0) {
            return;
        }
        if (legacyLikeSnapshot == null || !legacyLikeSnapshot.canConvertToInt()) {
            meta.put("legacy_like_count_at_backfill", legacyLikes);
            updated = true;
        }

        if (alreadyBackfilled) {
            long additionalViews = Math.max(0, minimumLegacyViews - existingLegacyViews);
            if (additionalViews > 0) {
                addSyntheticViews(dailyCounts, additionalViews);
                meta.put("view_count", (int) Math.min(Integer.MAX_VALUE, (long) viewCount + additionalViews));
                updated = true;
            }
        } else {
            long legacyViews = Math.max(Math.max(legacyAggregateViews, minimumLegacyViews), existingLegacyViews);
            addSyntheticViews(dailyCounts, legacyViews - existingLegacyViews);
            meta.put("view_count", (int) Math.min(Integer.MAX_VALUE, realViewCount + legacyViews));
            meta.put("legacy_view_dates_backfilled", true);
            updated = true;
        }

        if (updated) {
            objectMapper.writeValue(metadataFile.toFile(), metadata);
        }
    }

    private boolean hasImportedVideoMetadata(ObjectNode meta) {
        return meta.has("channel")
                || meta.has("channel_follower_count")
                || meta.has("categories")
                || meta.has("tags");
    }

    private void addSyntheticViews(ObjectNode dailyCounts, long viewCount) {
        if (viewCount <= 0) return;

        LocalDate today = LocalDate.now();
        double[] weights = new double[365];
        double totalWeight = 0;
        for (int index = 0; index < weights.length; index++) {
            weights[index] = ThreadLocalRandom.current().nextDouble();
            totalWeight += weights[index];
        }
        long[] dailyViewCounts = new long[weights.length];
        long assignedViews = 0;
        for (int index = 0; index < weights.length; index++) {
            dailyViewCounts[index] = (long) Math.floor(viewCount * (weights[index] / totalWeight));
            assignedViews += dailyViewCounts[index];
        }
        for (long remaining = viewCount - assignedViews; remaining > 0; remaining--) {
            dailyViewCounts[ThreadLocalRandom.current().nextInt(dailyViewCounts.length)]++;
        }
        for (int index = 0; index < dailyViewCounts.length; index++) {
            if (dailyViewCounts[index] > 0) {
                String date = today.minusDays(dailyViewCounts.length - index - 1L).toString();
                long totalForDate = dailyCounts.path(date).asLong(0) + dailyViewCounts[index];
                dailyCounts.put(date, (int) Math.min(Integer.MAX_VALUE, totalForDate));
            }
        }
    }

    public synchronized void recordVideoView(String videoId) {
        Path metadataFile = storeDirectory.resolve(videoId + ".json");
        if (!Files.isRegularFile(metadataFile)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Video not found");
        }
        try {
            JsonNode metadataNode = objectMapper.readTree(metadataFile.toFile());
            if (!(metadataNode instanceof ObjectNode metadata)) {
                throw new IllegalStateException("Video metadata must be a JSON object");
            }
            JsonNode metaNode = metadata.get("meta");
            if (metaNode != null && !metaNode.isObject()) {
                throw new IllegalStateException("Video metadata field 'meta' must be an object");
            }
            ObjectNode meta = metaNode == null ? metadata.putObject("meta") : (ObjectNode) metaNode;
            JsonNode viewDatesNode = meta.get("view_dates");
            if (viewDatesNode != null && !viewDatesNode.isArray()) {
                throw new IllegalStateException("Video view dates must be stored as an array");
            }
            backfillLegacyViewDates(metadataFile, metadata, meta, viewDatesNode);
            viewDatesNode = meta.get("view_dates");
            ArrayNode viewDates = viewDatesNode == null ? meta.putArray("view_dates") : (ArrayNode) viewDatesNode;
            viewDates.add(LocalDate.now().toString());
            meta.put("view_count", Math.max(0, meta.path("view_count").asInt(0)) + 1);
            objectMapper.writeValue(metadataFile.toFile(), metadata);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to record video view", exception);
        }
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
                user.getUsername(),
                user.getAvatarUrl()
        );
    }

    public List<VideosInformation> searchVideos(String query) {
        if (query == null || query.isBlank()) {
            return List.of();
        }

        String normalizedQuery = query.trim().toLowerCase(Locale.ROOT);
        return getVideos().stream()
                .filter(video -> video.title().toLowerCase(Locale.ROOT).contains(normalizedQuery))
                .toList();
    }

    public RandomVideosInformation getRandomVideos(int limit, List<String> excludedIds) {
        Set<String> excluded = excludedIds == null ? Set.of() : Set.copyOf(excludedIds);
        List<VideosInformation> availableVideos = new ArrayList<>(getVideos().stream()
                .filter(video -> !excluded.contains(video.video_id()))
                .toList());
        Collections.shuffle(availableVideos, ThreadLocalRandom.current());

        int batchSize = Math.min(Math.max(0, limit), RANDOM_VIDEO_BATCH_SIZE);
        List<VideosInformation> videos = availableVideos.stream()
                .limit(batchSize)
                .toList();
        return new RandomVideosInformation(videos, availableVideos.size() > videos.size());
    }
}