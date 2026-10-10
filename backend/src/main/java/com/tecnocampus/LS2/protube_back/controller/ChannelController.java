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

    //1. As a user, I wanna be able to change the name of my channel
    @PutMapping("/change_name")
    @ResponseStatus(HttpStatus.OK)
    public ChannelInformation change_name (@RequestParam int channel_id, @RequestParam String new_name) {
        return channelService.change_name(channel_id, new_name);
    }
}
