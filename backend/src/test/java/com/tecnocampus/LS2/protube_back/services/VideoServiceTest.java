package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.mock.web.MockMultipartFile;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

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