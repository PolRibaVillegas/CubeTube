package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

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
    }

}