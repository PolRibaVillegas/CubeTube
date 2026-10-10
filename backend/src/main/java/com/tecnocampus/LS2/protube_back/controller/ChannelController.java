package com.tecnocampus.LS2.protube_back.controller;

@RestController
@RequestMapping("/api/users")
public class ChannelController {
    // This class will work as an api rest controller.
    // This one will be used to manage the users of the application.

    // This controller uses the UserService
    ChannelService channelService;

    // Contructor Method
    public ChannelController (ChannelService channelService){
        this.channelService=channelService;
    }

    //As a registered user, I want to change the name of my channel
    //TODO
    @PutMapping("channelId, new_name")
    public void change_name (new_name) {
        channelService.change_name(new_name);
    }

}
