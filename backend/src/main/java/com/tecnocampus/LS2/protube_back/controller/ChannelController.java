package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.ChannelService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;

@RestController
@RequestMapping("/api/channels")
public class ChannelController {
    private final ChannelService channelService;
    private final VideoService videoService;
    public ChannelController (ChannelService channelService, VideoService videoService){
        this.channelService=channelService;
        this.videoService = videoService;
    }

    @PostMapping
    public ResponseEntity<ChannelInformation> createChannel(@RequestBody ChannelCommand command, HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        ChannelInformation channel = channelService.createChannel(userId, command);
        return channel == null ? ResponseEntity.badRequest().build() : ResponseEntity.status(HttpStatus.CREATED).body(channel);
    }

    @GetMapping("/me")
    public ResponseEntity<ChannelInformation> getMyChannel(HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        ChannelInformation channel = channelService.getChannelForUser(userId);
        return channel == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(channel);
    }

    @PostMapping(value = "/{channelId}/videos", consumes = "multipart/form-data")
    public ResponseEntity<VideosInformation> uploadToChannel(
            @PathVariable int channelId,
            @RequestPart("file") MultipartFile file,
            @RequestPart(value = "thumbnail", required = false) MultipartFile thumbnail,
            @RequestPart("title") String title,
            @RequestPart(value = "description", required = false) String description,
            @RequestPart(value = "duration", required = false) String duration,
            HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!channelService.ownsChannel(userId, channelId)) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(videoService.uploadVideo(file, thumbnail, title, description, String.valueOf(userId), duration));
    }

    @GetMapping("/{channel_id}")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation getChannel(@PathVariable int channel_id) {
        return channelService.getChannel(channel_id);
    }

    @PutMapping("/{channelId}")
    public ResponseEntity<ChannelInformation> updateChannel(
            @PathVariable int channelId,
            @RequestBody ChannelCommand command,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!channelService.ownsChannel(userId, channelId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        ChannelInformation channel = channelService.updateChannel(channelId, command);
        return channel == null ? ResponseEntity.badRequest().build() : ResponseEntity.ok(channel);
    }

    @PutMapping("/change_name")
    public ResponseEntity<ChannelInformation> change_name(
            @RequestParam int channel_id,
            @RequestParam String new_name,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!channelService.ownsChannel(userId, channel_id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        ChannelInformation channel = channelService.change_name(channel_id, new_name);
        return channel == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(channel);
    }

    @PutMapping("/change_description")
    public ResponseEntity<ChannelInformation> change_description(
            @RequestParam int channel_id,
            @RequestParam String new_description,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (!channelService.ownsChannel(userId, channel_id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        ChannelInformation channel = channelService.change_description(channel_id, new_description);
        return channel == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(channel);
    }

    @PostMapping("/subscribe")
    public ResponseEntity<ChannelInformation> subscribe (
            @RequestParam int channel_id,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        ChannelInformation channel = channelService.subscribe(channel_id, userId);
        return channel == null ? ResponseEntity.badRequest().build() : ResponseEntity.ok(channel);
    }

    @PutMapping("/unsubscribe")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<ChannelInformation> unsubscribe (
            @RequestParam int channel_id,
            HttpSession session
    ) {
        Integer userId = (Integer) session.getAttribute("userId");
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        ChannelInformation channel = channelService.unsubscribe(channel_id, userId);
        return channel == null ? ResponseEntity.badRequest().build() : ResponseEntity.ok(channel);
    }

    @PostMapping("/legacy-video")
    @ResponseStatus(HttpStatus.CREATED)
    public ChannelInformation create_video( @RequestBody ChannelCommand channelCommand, @RequestParam int channel_id, @RequestParam String video_name, @RequestParam long duration, @RequestParam int user_id) {
        return channelService.create_video(channelCommand, channel_id, video_name, duration, user_id);

    }

    @PutMapping("/delete_video")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation delete_video(@RequestParam int channel_id, @RequestParam int video_id, @RequestParam int user_id) {
        return channelService.delete_video(channel_id, video_id, user_id);
    }

}
