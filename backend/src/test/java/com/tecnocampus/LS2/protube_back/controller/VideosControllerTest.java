package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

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
}