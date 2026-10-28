package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/videos")
public class VideosController {

    private final VideoService videoService;

    public VideosController(VideoService videoService) {
        this.videoService = videoService;
    }

    @GetMapping("")
    public ResponseEntity<List<VideosInformation>> getVideos() {
        return ResponseEntity.ok().body(videoService.getVideos());
    }

    // 1. As a registered user, I want to view the statistics of one of my published videos
    @GetMapping("/{video_id}/statistics")
    @ResponseStatus(HttpStatus.OK)
    public VideosInformation getVideoStatistics(@RequestParam int user_id, @PathVariable int video_id) {
        return videoService.getVideoStatistics(user_id, video_id);
    }

    // 2. As a user, I want to search videos in the search bar by title or keywords
    @GetMapping("/search")
    @ResponseStatus(HttpStatus.OK)
    public List<VideosInformation> searchVideos(@RequestParam String query) {
        return videoService.searchVideos(query);
    }
}