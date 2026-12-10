package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoLikeInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoStatisticsInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.RandomVideosInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class VideosControllerTest {

    @InjectMocks
    VideosController videosController;

    @Autowired
    @Mock
    VideoService videoService;


    @Test
    void getVideos() {
        List<VideosInformation> videos = List.of(
                new VideosInformation("1", "Video 1", "Description", "/media/1.mp4", 10, 2, 1),
                new VideosInformation("2", "Video 2", "Description", "/media/2.mp4", 20, 3, 2)
        );
        when(videoService.getVideos()).thenReturn(videos);
        assertEquals(videos, videosController.getVideos().getBody());
    }

    @Test
    void getRandomVideosExcludesPreviouslyLoadedIds() {
        RandomVideosInformation randomVideos = new RandomVideosInformation(List.of(), false);
        List<String> excludedIds = List.of("1", "2");
        when(videoService.getRandomVideos(8, excludedIds)).thenReturn(randomVideos);

        assertEquals(randomVideos, videosController.getRandomVideos(8, excludedIds).getBody());
        verify(videoService).getRandomVideos(8, excludedIds);
    }

    @Test
    void getVideo() {
        VideosInformation video = new VideosInformation("video-1", "Video 1", "Description", "/media/video-1.mp4", 10, 2, 1);
        when(videoService.getVideo("video-1")).thenReturn(video);

        assertEquals(video, videosController.getVideo("video-1").getBody());
        verify(videoService).getVideo("video-1");
    }

    @Test
    void getVideoStatisticsReturnsViewHistoryForAuthenticatedUsers() {
        VideoStatisticsInformation statistics = new VideoStatisticsInformation(
                "video-1", "Video 1", "Description", "/media/1.mp4", null, 10, 2, 1,
                List.of(LocalDate.parse("2026-11-25"))
        );
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 1);
        when(videoService.getVideoStatistics("video-1")).thenReturn(statistics);

        assertEquals(statistics, videosController.getVideoStatistics("video-1", session).getBody());
    }

    @Test
    void recordsVideoViewWithoutRequiringAuthentication() {
        assertEquals(HttpStatus.NO_CONTENT, videosController.recordVideoView("video-1").getStatusCode());
        verify(videoService).recordVideoView("video-1");
    }

    @Test
    void getVideoLikeRequiresAuthentication() {
        assertEquals(
                HttpStatus.UNAUTHORIZED,
                videosController.getVideoLike("video-1", new MockHttpSession()).getStatusCode()
        );
    }

    @Test
    void getVideoLikeReturnsTheCurrentUsersLikeState() {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        VideoLikeInformation likeInformation = new VideoLikeInformation(true, 5);
        when(videoService.getVideoLikeInformation("video-1", 42)).thenReturn(likeInformation);

        assertEquals(likeInformation, videosController.getVideoLike("video-1", session).getBody());
    }
}