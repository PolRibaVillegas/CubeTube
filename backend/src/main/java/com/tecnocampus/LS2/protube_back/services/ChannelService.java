package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.springframework.stereotype.Service;

@Service
public class ChannelService {

    public ChannelInformation change_name(int channel_id, String new_name) {
        // Ask the repository to give us the channel with the name of t
        // we need the ID of the channel
        // and also the new name of the channel

        return null; // TODO
    }

    public ChannelInformation change_description(int channelId, String newDescription) {
        // Similar to the one above , we want to ask the repository
        // to give us the channel id, of the channel we want to change the description of
        // TODO
        return null;
    }

    public ChannelInformation subscribe(int channelId, int userId) {
        //TODO
        return null;
    }

    public ChannelInformation unsubscribe(int channelId, int userId) {
        //TODO
        return null;
    }

    public ChannelInformation create_video(ChannelCommand channelCommand, int channelId, String videoName, long duration, int user_id) {
        //TODO
        //Create a function, that creates a new video for the channel of the user.
        return null;
    }

    public ChannelInformation delete_video(int channelId, int videoId, int userId) {
        //TODO
        //Create a function that deletes and existing video of the user channel
        return null;
    }
}
