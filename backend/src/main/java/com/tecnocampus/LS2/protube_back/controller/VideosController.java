package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.VideoCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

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

    @PostMapping("")
    public ResponseEntity<VideosInformation> createVideo(@RequestBody VideoCommand videoCommand, HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(videoService.createVideo(videoCommand, userId));
    }

    @PostMapping(value = "/upload", consumes = "multipart/form-data")
    public ResponseEntity<VideosInformation> uploadVideo(
            @RequestPart("file") MultipartFile file,
            @RequestPart("title") String title,
            @RequestPart(value = "description", required = false) String description,
            @RequestPart("author") String author,
            @RequestPart(value = "duration", required = false) String duration,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (!String.valueOf(userId).equals(author)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(videoService.uploadVideo(file, title, description, author, duration));
    }

    // 1. As a registered user, I want to view the statistics of one of my published videos
    @GetMapping("/{video_id}/statistics")
    public ResponseEntity<VideosInformation> getVideoStatistics(
            @PathVariable("video_id") String video_id,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(videoService.getVideoStatistics(video_id));
    }

    @GetMapping("/{video_id}/creator")
    public ResponseEntity<VideoCreatorInformation> getVideoCreator(@PathVariable String video_id) {
        VideoCreatorInformation creator = videoService.getVideoCreator(video_id);
        return creator == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(creator);
    }

    @PutMapping("/{video_id}/like")
    public ResponseEntity<java.util.Map<String, Integer>> toggleVideoLike(
            @PathVariable String video_id,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        int likes = videoService.toggleVideoLike(video_id, userId);
        return ResponseEntity.ok(java.util.Map.of("likes", likes));
    }

    // 2. As a user, I want to search videos in the search bar by title or keywords
    @GetMapping("/search")
    @ResponseStatus(HttpStatus.OK)
    public List<VideosInformation> searchVideos(@RequestParam String query) {
        return videoService.searchVideos(query);
    }
}