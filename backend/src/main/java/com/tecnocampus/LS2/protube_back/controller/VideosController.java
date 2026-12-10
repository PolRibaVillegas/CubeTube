package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.VideoCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoCreatorInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoLikeInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideoStatisticsInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.RandomVideosInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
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

    @GetMapping("/random")
    public ResponseEntity<RandomVideosInformation> getRandomVideos(
            @RequestParam(defaultValue = "8") int limit,
            @RequestParam(required = false) List<String> exclude
    ) {
        return ResponseEntity.ok(videoService.getRandomVideos(limit, exclude));
    }

    @GetMapping("/{video_id}")
    public ResponseEntity<VideosInformation> getVideo(@PathVariable("video_id") String videoId) {
        return ResponseEntity.ok(videoService.getVideo(videoId));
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
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail,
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
                .body(videoService.uploadVideo(file, thumbnail, title, description, author, duration));
    }

    @GetMapping("/{video_id}/statistics")
    public ResponseEntity<VideoStatisticsInformation> getVideoStatistics(
            @PathVariable("video_id") String video_id,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(videoService.getVideoStatistics(video_id));
    }

    @PostMapping("/{video_id}/views")
    public ResponseEntity<Void> recordVideoView(@PathVariable("video_id") String video_id) {
        videoService.recordVideoView(video_id);
        return ResponseEntity.noContent().build();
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

    @GetMapping("/{video_id}/like")
    public ResponseEntity<VideoLikeInformation> getVideoLike(
            @PathVariable("video_id") String videoId,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(videoService.getVideoLikeInformation(videoId, userId));
    }

    @GetMapping("/search")
    @ResponseStatus(HttpStatus.OK)
    public List<VideosInformation> searchVideos(@RequestParam String query) {
        return videoService.searchVideos(query);
    }
}