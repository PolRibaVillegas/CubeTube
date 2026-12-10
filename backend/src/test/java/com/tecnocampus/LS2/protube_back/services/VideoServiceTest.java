package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.VideoCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoLikeInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoStatisticsInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.springframework.mock.web.MockMultipartFile;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class VideoServiceTest {

    @Test
    void shouldReadVideoMetadataFromStore(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "duration": 12.5,
                  "title": "Test video",
                  "meta": {
                    "description": "A test video",
                    "view_count": 42,
                    "like_count": 6
                  }
                }
                """
        );

        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(
                List.of(new VideosInformation(
                        "7", "Test video", "A test video", "/media/7.mp4", 12.5, 42, 6
                )),
                videoService.getVideos()
        );
        assertEquals(
                new VideosInformation("7", "Test video", "A test video", "/media/7.mp4", 12.5, 42, 6),
                videoService.getVideo("7")
        );
    }

    @Test
    void shouldListMetadataInSortedOrderAndIgnoreNonVideoFiles(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("2.json"), """
                {"id":2,"title":"Second","meta":{}}
                """);
        Files.writeString(storeDirectory.resolve("1.json"), """
                {"id":1,"title":"First","meta":{}}
                """);
        Files.writeString(storeDirectory.resolve("3_tmp.info.json"), """
                {"id":3,"title":"Temporary","meta":{}}
                """);
        Files.writeString(storeDirectory.resolve("notes.txt"), "not video metadata");
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(
                List.of("1", "2"),
                videoService.getVideos().stream().map(VideosInformation::video_id).toList()
        );
    }

    @Test
    void shouldCreateVideoMetadataAndAssociateTheVideoWithItsAuthor(@TempDir Path storeDirectory) throws IOException {
        User user = new User("author", "password", "author@example.test");
        ReflectionTestUtils.setField(user, "user_id", 5);
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById(5)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper(), userRepository);

        VideosInformation created = videoService.createVideo(
                new VideoCommand("Lesson", "Intro", "/media/lesson.mp4", 45, "5", "/media/cover.webp"),
                5
        );

        assertEquals(
                new VideosInformation("0", "Lesson", "Intro", "/media/lesson.mp4", "/media/cover.webp", 45, 0, 0),
                created
        );
        assertEquals(List.of(0), user.getChannel().getVideos());
        assertEquals("Lesson", new ObjectMapper().readTree(storeDirectory.resolve("0.json").toFile())
                .path("title").asText());
        verify(userRepository).save(user);
    }

    @Test
    void shouldRejectVideoCreationByAnotherUsersChannel(@TempDir Path storeDirectory) {
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertThrows(ResponseStatusException.class, () -> videoService.createVideo(
                new VideoCommand("Lesson", "", "/media/lesson.mp4", 45, "8", null),
                5
        ));
    }

    @Test
    void shouldFindTheCreatorAssociatedWithAVideo() {
        User user = new User("creator", "password", "creator@example.test");
        ReflectionTestUtils.setField(user, "user_id", 5);
        ReflectionTestUtils.setField(user.getChannel(), "channel_id", 12);
        user.setAvatarUrl("avatar-data");
        user.AddNewVideo(7);
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findAll()).thenReturn(List.of(user));
        VideoService videoService = new VideoService("unused", new ObjectMapper(), userRepository);

        VideoCreatorInformation creator = videoService.getVideoCreator("7");

        assertEquals(new VideoCreatorInformation("5", "12", "creator", "avatar-data"), creator);
        assertNull(videoService.getVideoCreator("missing"));
    }

    @Test
    void shouldSearchVideoTitlesByCaseInsensitiveSubstring(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("1.json"),
                """
                {"id": 1, "title": "The Galactic Adventure", "duration": 12}
                """
        );
        Files.writeString(
                storeDirectory.resolve("2.json"),
                """
                {"id": 2, "title": "A Different Story", "duration": 12}
                """
        );
        Files.writeString(
                storeDirectory.resolve("3.json"),
                """
                {"id": 3, "title": "Adventure Begins", "duration": 12}
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(
                List.of(
                        new VideosInformation("1", "The Galactic Adventure", "", "/media/1.mp4", 12, 0, 0),
                        new VideosInformation("3", "Adventure Begins", "", "/media/3.mp4", 12, 0, 0)
                ),
                videoService.searchVideos("ADVENT")
        );
        assertTrue(videoService.searchVideos("   ").isEmpty());
    }

    @Test
    void shouldReturnRandomVideosInNonRepeatingBatches(@TempDir Path storeDirectory) throws IOException {
        for (int id = 1; id <= 9; id++) {
            Files.writeString(
                    storeDirectory.resolve(id + ".json"),
                    "{\"id\": " + id + ", \"title\": \"Video " + id + "\", \"duration\": 12}"
            );
        }
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        var firstBatch = videoService.getRandomVideos(8, null);
        List<VideosInformation> randomVideos = firstBatch.videos();

        assertEquals(8, randomVideos.size());
        assertTrue(firstBatch.has_more());
        assertEquals(8, randomVideos.stream().map(VideosInformation::video_id).distinct().count());
        assertTrue(randomVideos.stream().allMatch(video -> video.video_id().matches("[1-9]")));

        var finalBatch = videoService.getRandomVideos(
                8,
                randomVideos.stream().map(VideosInformation::video_id).toList()
        );
        assertEquals(1, finalBatch.videos().size());
        assertFalse(finalBatch.has_more());
        assertTrue(randomVideos.stream().noneMatch(video -> video.video_id().equals(finalBatch.videos().get(0).video_id())));

    }

    @Test
    void shouldReturnVideoViewDatesForStatistics(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "duration": 12.5,
                  "meta": {
                    "description": "A test video",
                    "view_count": 2,
                    "like_count": 1,
                    "view_dates": ["2026-11-23", "2026-11-25"]
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(
                List.of(LocalDate.parse("2026-11-23"), LocalDate.parse("2026-11-25")),
                videoService.getVideoStatistics("7").view_dates()
        );
    }

    @Test
    void shouldRecordViewsAndKeepTheDateHistory(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "duration": 12.5,
                  "meta": {
                    "description": "A test video",
                    "view_count": 2,
                    "view_dates": ["2026-11-23"]
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        videoService.recordVideoView("7");

        assertEquals(3, videoService.getVideoStatistics("7").views());
        assertEquals(
                List.of(LocalDate.parse("2026-11-23"), LocalDate.now()),
                videoService.getVideoStatistics("7").view_dates()
        );
    }

    @Test
    void shouldKeepRecordedViewsAcrossServiceInstances(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "duration": 12.5,
                  "meta": {
                    "view_count": 0
                  }
                }
                """
        );
        new VideoService(storeDirectory.toString(), new ObjectMapper()).recordVideoView("7");

        assertEquals(1, new VideoService(storeDirectory.toString(), new ObjectMapper())
                .getVideoStatistics("7").views());
        assertEquals(
                List.of(LocalDate.now()),
                new VideoService(storeDirectory.toString(), new ObjectMapper())
                        .getVideoStatistics("7").view_dates()
        );
    }

    @Test
    void shouldClampNegativeCountersWhenReadingVideoMetadata(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "duration": 12.5,
                  "meta": {
                    "view_count": -8,
                    "like_count": -3
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(0, videoService.getVideo("7").views());
        assertEquals(0, videoService.getVideo("7").likes());
    }

    @Test
    void shouldPreserveSeededLikeCountWhenTogglingUserLike(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "duration": 12.5,
                  "meta": {
                    "like_count": 8,
                    "liked_by_users": []
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(9, videoService.toggleVideoLike("7", 42));
        assertEquals(8, videoService.toggleVideoLike("7", 42));
        assertEquals(8, videoService.getVideoStatistics("7").likes());
    }

    @Test
    void shouldReturnWhetherTheCurrentUserLikedTheVideo(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Test video",
                  "meta": {
                    "like_count": 2,
                    "liked_by_users": [42, 84]
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        assertEquals(new VideoLikeInformation(true, 2), videoService.getVideoLikeInformation("7", 42));
        assertEquals(new VideoLikeInformation(false, 2), videoService.getVideoLikeInformation("7", 7));
    }

    @Test
    void shouldBackfillMissingLegacyViewDatesOnceWithoutChangingRealHistory(@TempDir Path storeDirectory)
            throws IOException {
        Files.writeString(
                storeDirectory.resolve("7.json"),
                """
                {
                  "id": 7,
                  "title": "Legacy video",
                  "meta": {
                    "view_count": 20
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());
        LocalDate earliestDate = LocalDate.now().minusDays(364);
        var statistics = videoService.getVideoStatistics("7");
        Map<String, Integer> generatedCounts = statistics.legacy_view_counts_by_date();

        assertTrue(statistics.view_dates().isEmpty());
        assertEquals(20, generatedCounts.values().stream().mapToInt(Integer::intValue).sum());
        assertTrue(generatedCounts.size() <= 365);
        assertTrue(generatedCounts.keySet().stream().map(LocalDate::parse).allMatch(date ->
                !date.isBefore(earliestDate) && !date.isAfter(LocalDate.now())));
        assertTrue(new ObjectMapper().readTree(storeDirectory.resolve("7.json").toFile())
                .path("meta").path("legacy_view_dates_backfilled").asBoolean());
        assertEquals(generatedCounts, videoService.getVideoStatistics("7").legacy_view_counts_by_date());

        Files.writeString(
                storeDirectory.resolve("8.json"),
                """
                {
                  "id": 8,
                  "title": "Video with real history",
                  "meta": {
                    "view_count": 2,
                    "view_dates": ["2026-11-20", "2026-11-21"]
                  }
                }
                """
        );
        assertEquals(
                List.of(LocalDate.parse("2026-11-20"), LocalDate.parse("2026-11-21")),
                videoService.getVideoStatistics("8").view_dates()
        );
        assertFalse(new ObjectMapper().readTree(storeDirectory.resolve("8.json").toFile())
                .path("meta").has("legacy_view_dates_backfilled"));
    }

    @Test
    void shouldGiveLegacyVideosAtLeastTwoSyntheticViewsPerLegacyLike(@TempDir Path storeDirectory)
            throws IOException {
        Files.writeString(
                storeDirectory.resolve("11.json"),
                """
                {
                  "id": 11,
                  "title": "Imported legacy video",
                  "meta": {
                    "view_count": 0,
                    "like_count": 12,
                    "channel_follower_count": 1000
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        var statistics = videoService.getVideoStatistics("11");
        int syntheticViews = statistics.legacy_view_counts_by_date().values().stream()
                .mapToInt(Integer::intValue)
                .sum();

        assertEquals(24, statistics.views());
        assertEquals(24, syntheticViews);
        assertTrue(statistics.legacy_view_dates_backfilled());
        assertEquals(12, new ObjectMapper().readTree(storeDirectory.resolve("11.json").toFile())
                .path("meta").path("legacy_like_count_at_backfill").asInt());
    }

    @Test
    void shouldExcludeRealViewsAndLikesFromLegacySyntheticTargets(@TempDir Path storeDirectory)
            throws IOException {
        Files.writeString(
                storeDirectory.resolve("14.json"),
                """
                {
                  "id": 14,
                  "title": "Imported video with real activity",
                  "meta": {
                    "view_count": 4,
                    "like_count": 12,
                    "liked_by_users": [42, 84],
                    "view_dates": ["2026-11-29", "2026-11-30"],
                    "channel": "Legacy channel"
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        var statistics = videoService.getVideoStatistics("14");
        int syntheticViews = statistics.legacy_view_counts_by_date().values().stream()
                .mapToInt(Integer::intValue)
                .sum();

        assertEquals(22, statistics.views());
        assertEquals(20, syntheticViews);
        assertEquals(2, statistics.view_dates().size());

        ObjectMapper mapper = new ObjectMapper();
        var metadata = (com.fasterxml.jackson.databind.node.ObjectNode) mapper.readTree(
                storeDirectory.resolve("14.json").toFile());
        var meta = (com.fasterxml.jackson.databind.node.ObjectNode) metadata.path("meta");
        meta.put("like_count", 13);
        meta.withArray("liked_by_users").add(99);
        mapper.writeValue(storeDirectory.resolve("14.json").toFile(), metadata);

        var afterRealActivity = videoService.getVideoStatistics("14");
        assertEquals(20, afterRealActivity.legacy_view_counts_by_date().values().stream()
                .mapToInt(Integer::intValue)
                .sum());
        assertEquals(13, afterRealActivity.likes());
    }

    @Test
    void shouldNotSynthesizeViewsFromLikesForNonLegacyOrRealHistory(@TempDir Path storeDirectory)
            throws IOException {
        Files.writeString(
                storeDirectory.resolve("12.json"),
                """
                {
                  "id": 12,
                  "title": "New video",
                  "meta": {
                    "view_count": 0,
                    "like_count": 20
                  }
                }
                """
        );
        Files.writeString(
                storeDirectory.resolve("13.json"),
                """
                {
                  "id": 13,
                  "title": "Video with real history",
                  "meta": {
                    "view_count": 1,
                    "like_count": 20,
                    "view_dates": ["2026-11-30"]
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        var newVideoStatistics = videoService.getVideoStatistics("12");
        var realHistoryStatistics = videoService.getVideoStatistics("13");

        assertEquals(0, newVideoStatistics.views());
        assertTrue(newVideoStatistics.legacy_view_counts_by_date().isEmpty());
        assertFalse(new ObjectMapper().readTree(storeDirectory.resolve("12.json").toFile())
                .path("meta").has("legacy_view_dates_backfilled"));
        assertEquals(1, realHistoryStatistics.views());
        assertTrue(realHistoryStatistics.legacy_view_counts_by_date().isEmpty());
        assertFalse(new ObjectMapper().readTree(storeDirectory.resolve("13.json").toFile())
                .path("meta").has("legacy_view_dates_backfilled"));
    }

    @Test
    void shouldPreserveRealViewsWhenRecordingOnLegacyVideo(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(
                storeDirectory.resolve("9.json"),
                """
                {
                  "id": 9,
                  "title": "Legacy video",
                  "meta": {
                    "view_count": 5
                  }
                }
                """
        );
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());

        videoService.recordVideoView("9");
        var statistics = videoService.getVideoStatistics("9");

        assertEquals(6, statistics.views());
        assertEquals(1, statistics.view_dates().size());
        assertEquals(LocalDate.now(), statistics.view_dates().get(0));
        assertEquals(5, statistics.legacy_view_counts_by_date().values().stream().mapToInt(Integer::intValue).sum());
        assertTrue(statistics.legacy_view_dates_backfilled());
    }

    @Test
    void shouldBackfillVeryLargeLegacyViewCountsWithoutExpandingPerViewHistory(@TempDir Path storeDirectory)
            throws IOException {
        Files.writeString(
                storeDirectory.resolve("10.json"),
                """
                {
                  "id": 10,
                  "title": "Popular legacy video",
                  "meta": {
                    "view_count": 2000000000
                  }
                }
                """
        );
        VideoStatisticsInformation statistics = new VideoService(storeDirectory.toString(), new ObjectMapper())
                .getVideoStatistics("10");

        assertEquals(
                2_000_000_000,
                statistics.legacy_view_counts_by_date().values().stream().mapToLong(Integer::longValue).sum()
        );
        assertTrue(statistics.legacy_view_counts_by_date().size() <= 365);
    }

    @Test
    void shouldStoreUploadedVideoAndMetadata(@TempDir Path storeDirectory) throws IOException {
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());
        MockMultipartFile file = new MockMultipartFile(
                "file", "lesson.mp4", "video/mp4", new byte[] {1, 2, 3}
        );

        VideosInformation created = videoService.uploadVideo(file, "Lesson", "Description", "1", "12.5");

        assertEquals(
                new VideosInformation("0", "Lesson", "Description", "/media/0.mp4", 12.5, 0, 0),
                created
        );
        assertArrayEquals(new byte[] {1, 2, 3}, Files.readAllBytes(storeDirectory.resolve("0.mp4")));
        assertEquals(
                "Lesson",
                new ObjectMapper().readTree(storeDirectory.resolve("0.json").toFile()).path("title").asText()
        );
    }

    @Test
    void shouldStoreUploadedThumbnail(@TempDir Path storeDirectory) throws IOException {
        VideoService videoService = new VideoService(storeDirectory.toString(), new ObjectMapper());
        MockMultipartFile file = new MockMultipartFile(
                "file", "lesson.mp4", "video/mp4", new byte[] {1, 2, 3}
        );
        MockMultipartFile thumbnail = new MockMultipartFile(
                "thumbnail", "cover.webp", "image/webp", new byte[] {4, 5, 6}
        );

        VideosInformation created = videoService.uploadVideo(
                file, thumbnail, "Lesson", "Description", "1", "12.5"
        );

        assertEquals("/media/0.thumb.webp", created.thumbnail_url());
        assertArrayEquals(
                new byte[] {4, 5, 6},
                Files.readAllBytes(storeDirectory.resolve("0.thumb.webp"))
        );
        assertEquals(
                "/media/0.thumb.webp",
                new ObjectMapper().readTree(storeDirectory.resolve("0.json").toFile())
                        .path("thumbnail_url").asText()
        );
    }

}