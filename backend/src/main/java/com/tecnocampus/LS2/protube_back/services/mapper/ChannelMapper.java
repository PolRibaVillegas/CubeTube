package com.tecnocampus.LS2.protube_back.services.mapper;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;

public class ChannelMapper {
    public static Channel inputToDomain(ChannelCommand channelCommand) {
        return new Channel(channelCommand.channel_name(), channelCommand.channel_description());
    }

    public static ChannelInformation outputToInformation(Channel channel) {
        return new ChannelInformation(
                String.valueOf(channel.getChannel_id()),
                channel.getChannel_name(),
                channel.getChannel_description(),
                channel.getVideos().toArray().length,
                channel.getSubscribers().toArray().length,
                channel.getVideos(),
                channel.getSubscribers()
        );
    }
}
