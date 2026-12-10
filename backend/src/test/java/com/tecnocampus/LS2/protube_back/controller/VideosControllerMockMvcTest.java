package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.VideoCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoStatisticsInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class VideosControllerMockMvcTest {

    @Mock
    private VideoService videoService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new VideosController(videoService)).build();
    }

    @Test
    void listingReturnsVideoMetadata() throws Exception {
        when(videoService.getVideos()).thenReturn(List.of(
                new VideosInformation("7", "Cat video", "Cats", "/media/7.mp4", 12.5, 23, 4)
        ));

        mockMvc.perform(get("/api/videos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].video_id").value("7"))
                .andExpect(jsonPath("$[0].title").value("Cat video"))
                .andExpect(jsonPath("$[0].views").value(23));

        verify(videoService).getVideos();
    }

    @Test
    void readsIndividualVideosAndRecordsPublicViews() throws Exception {
        VideosInformation video =
                new VideosInformation("7", "Cat video", "Cats", "/media/7.mp4", 12.5, 23, 4);
        when(videoService.getVideo("7")).thenReturn(video);

        mockMvc.perform(get("/api/videos/7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Cat video"));
        mockMvc.perform(post("/api/videos/7/views"))
                .andExpect(status().isNoContent());

        verify(videoService).getVideo("7");
        verify(videoService).recordVideoView("7");
    }

    @Test
    void createsVideosOnlyForAuthenticatedUsers() throws Exception {
        String command = """
                {"title":"Cat video","description":"Cats","url":"/media/cat.mp4",
                 "duration":12.5,"author":"42","thumbnailUrl":"/media/cat.webp"}
                """;
        mockMvc.perform(post("/api/videos")
                        .contentType("application/json")
                        .content(command))
                .andExpect(status().isUnauthorized());

        VideosInformation video =
                new VideosInformation("7", "Cat video", "Cats", "/media/cat.mp4", 12.5, 0, 0);
        when(videoService.createVideo(any(VideoCommand.class), eq(42))).thenReturn(video);
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);

        mockMvc.perform(post("/api/videos")
                        .session(session)
                        .contentType("application/json")
                        .content(command))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.video_id").value("7"));

        verify(videoService).createVideo(any(VideoCommand.class), eq(42));
    }

    @Test
    void creatorEndpointReturnsTheCreatorOrNotFound() throws Exception {
        when(videoService.getVideoCreator("7"))
                .thenReturn(new VideoCreatorInformation("42", "9", "Ada", "/media/avatar.webp"));

        mockMvc.perform(get("/api/videos/7/creator"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("Ada"));

        when(videoService.getVideoCreator("8")).thenReturn(null);
        mockMvc.perform(get("/api/videos/8/creator"))
                .andExpect(status().isNotFound());

        verify(videoService).getVideoCreator("7");
        verify(videoService).getVideoCreator("8");
    }

    @Test
    void searchPassesTheQueryToTheVideoService() throws Exception {
        when(videoService.searchVideos("cat video")).thenReturn(List.of(
                new VideosInformation("7", "Cat video", "Cats", "/media/7.mp4", 12.5, 23, 4)
        ));

        mockMvc.perform(get("/api/videos/search").param("query", "cat video"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Cat video"));

        verify(videoService).searchVideos("cat video");
    }

    @Test
    void analyticsRequiresAnAuthenticatedSession() throws Exception {
        mockMvc.perform(get("/api/videos/7/statistics"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void analyticsReturnsStatisticsForAnAuthenticatedSession() throws Exception {
        VideoStatisticsInformation statistics = new VideoStatisticsInformation(
                "7",
                "Cat video",
                "Cats",
                "/media/7.mp4",
                null,
                12.5,
                23,
                4,
                List.of(LocalDate.parse("2026-11-25"))
        );
        when(videoService.getVideoStatistics("7")).thenReturn(statistics);
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);

        mockMvc.perform(get("/api/videos/7/statistics").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.video_id").value("7"))
                .andExpect(jsonPath("$.views").value(23))
                .andExpect(jsonPath("$.view_dates[0][0]").value(2026))
                .andExpect(jsonPath("$.view_dates[0][1]").value(11))
                .andExpect(jsonPath("$.view_dates[0][2]").value(25));

        verify(videoService).getVideoStatistics("7");
    }
}
