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
}
