package com.tecnocampus.LS2.protube_back.services.mapper;

public class ChannelMapper {
    public static Channel inputToDomain(UserCommand userCommand) {
        return new Channel(channelCommand.channel_name(), channelCommand.channel_description());
    }

    public static ChannelInformation outputToInformation(Channel channel) {
        return new ChannelInformation(
                String.valueOf(channel.getChannel_id()),
                channel.getChannelName(),
                channel.getChannelDescription(),
                channel.getVideosList();
                channel.getSubscribers();
        );
    }
}
