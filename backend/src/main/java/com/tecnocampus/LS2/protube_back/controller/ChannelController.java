package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.ChannelService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/channels")
public class ChannelController {
    // This class will work as an api rest controller.
    // This one will be used to manage the users of the application.

    private final ChannelService channelService;
    public ChannelController (ChannelService channelService){
        this.channelService=channelService;
    }

    @GetMapping("/{channel_id}")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation getChannel(@PathVariable int channel_id) {
        return channelService.getChannel(channel_id);
    }

    //1. As a user, I wanna be able to change the name of my channel
    @PutMapping("/change_name")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation change_name (@RequestParam int channel_id, @RequestParam String new_name) {
        return channelService.change_name(channel_id, new_name);
    }

    //2. As a registered user, I want to change the description of my channel.
    @PutMapping("/change_description")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation change_description (@RequestParam int channel_id, @RequestParam String new_description) {
        return channelService.change_description(channel_id, new_description);
    }

    //3. As a registered user, I want to subscribe to a channel.
    @PostMapping("/subscribe")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation subscribe (@RequestParam int channel_id, @RequestParam int user_id) {
        return channelService.subscribe(channel_id, user_id);
    }

    //4. As a registered user, I want to unsubscribe to a channel.
    @PutMapping("/unsubscribe")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation unsubscribe (@RequestParam int channel_id, @RequestParam int user_id) {
        return channelService.unsubscribe(channel_id, user_id);
    }

    //5. As a registered user I want to create a new video and add it to my own channel
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ChannelInformation create_video( @RequestBody ChannelCommand channelCommand, @RequestParam int channel_id, @RequestParam String video_name, @RequestParam long duration, @RequestParam int user_id) {
        return channelService.create_video(channelCommand, channel_id, video_name, duration, user_id);

    }

    //6. As a registered user I want to delete an existing video of my channel
    @PutMapping("/delete_video")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation delete_video(@RequestParam int channel_id, @RequestParam int video_id, @RequestParam int user_id) {
        return channelService.delete_video(channel_id, video_id, user_id);
    }

}
