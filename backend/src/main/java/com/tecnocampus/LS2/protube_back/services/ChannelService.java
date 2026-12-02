package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.domain.Video;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.mapper.ChannelMapper;
import com.tecnocampus.LS2.protube_back.services.mapper.UserMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChannelService {

    private final ChannelRepository channelRepository;
    private final UserRepository userRepository;

    // Constructor injection of the repositories
    public ChannelService(ChannelRepository channelRepository, UserRepository userRepository) {
        this.channelRepository = channelRepository;
        this.userRepository = userRepository;
    }

    public ChannelInformation getChannel(int channelId) {
        return channelRepository.findById(channelId)
                .map(ChannelMapper::outputToInformation)
                .orElse(null);
    }

    @Transactional
    public ChannelInformation createChannel(int userId, ChannelCommand command) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getChannel() != null || command == null
                || command.channel_name() == null || command.channel_name().isBlank()) {
            return null;
        }
        Channel channel = ChannelMapper.inputToDomain(command);
        user.setChannel(channel);
        userRepository.save(user);
        return ChannelMapper.outputToInformation(channel);
    }

    public ChannelInformation getChannelForUser(int userId) {
        User user = userRepository.findById(userId).orElse(null);
        return user == null || user.getChannel() == null
                ? null : ChannelMapper.outputToInformation(user.getChannel());
    }

    public boolean ownsChannel(int userId, int channelId) {
        User user = userRepository.findById(userId).orElse(null);
        return user != null && user.getChannel() != null && user.getChannel().getChannel_id() == channelId;
    }

    @Transactional
    public ChannelInformation updateChannel(int channelId, ChannelCommand command) {
        if (command == null || command.channel_name() == null || command.channel_name().isBlank()) {
            return null;
        }
        Channel channel = channelRepository.findById(channelId).orElse(null);
        if (channel == null) {
            return null;
        }

        channel.setChannel_name(command.channel_name().trim());
        channel.setChannel_description(command.channel_description() == null ? "" : command.channel_description().trim());
        return ChannelMapper.outputToInformation(channelRepository.save(channel));
    }

    public ChannelInformation change_name(int channel_id, String new_name) {
        Channel channel_to_change = channelRepository.findById(channel_id).orElse(null);

        if (channel_to_change != null) {
            channel_to_change.setChannel_name(new_name);
            channel_to_change = channelRepository.save(channel_to_change);
            return ChannelMapper.outputToInformation(channel_to_change);
        }

        return null;

    }

    public ChannelInformation change_description(int channelId, String newDescription) {
        // Similar to the one above , we want to ask the repository
        // to give us the channel id, of the channel we want to change the description of

        Channel channel_to_change = channelRepository.findById(channelId).orElse(null);

        if (channel_to_change != null) {
            channel_to_change.setChannel_description(newDescription);
            channel_to_change = channelRepository.save(channel_to_change);
            return ChannelMapper.outputToInformation(channel_to_change);
        }

        return null;
    }

    public ChannelInformation subscribe(int channelId, int userId) {
        Channel subscribedChannel = channelRepository.findById(channelId).orElse(null);
        User subscribingUser = userRepository.findById(userId).orElse(null);

        if (subscribedChannel == null || subscribingUser == null)
            return null; // TODO Throw NotFoundException

        if (subscribedChannel.getSubscribers().contains(userId))
            return null; // // TODO Throw BadRequestException

        subscribedChannel.addSubscriber(userId);
        channelRepository.save(subscribedChannel);

        // INFO FUTURE: We will implement notifications in the future, so we will have to create a notification to the channel owner,
        // that a new user has subscribed to his channel.

        return ChannelMapper.outputToInformation(subscribedChannel);
    }

    public ChannelInformation unsubscribe(int channelId, int userId) {
        //TODO

        Channel unsubscribedChannel = channelRepository.findById(channelId).orElse(null);
        User unsubscribingUser = userRepository.findById(userId).orElse(null);

        if (unsubscribedChannel == null || unsubscribingUser == null)
            return null; // TODO Throw NotFoundException

        if (!unsubscribedChannel.getSubscribers().contains(userId))
            return null; // // TODO Throw BadRequestException

        unsubscribedChannel.removeSubscriber(userId);
        channelRepository.save(unsubscribedChannel);

        return ChannelMapper.outputToInformation(unsubscribedChannel);
    }

    public ChannelInformation create_video(ChannelCommand channelCommand, int channelId, String videoName, long duration, int user_id) {
        //TODO
        //Create a function, that creates a new video for the channel of the user.
        Channel channel = ChannelMapper.inputToDomain(channelCommand);
        User user = userRepository.findById(user_id).orElse(null);
        Video video = new Video(videoName, duration);

        if  (channel == null || user == null)
            return null; // TODO Throw NotFoundException
        if (user.getChannel().getChannel_id() == channelId)
            channel.getVideos().add(video.getVideo_id());
        channelRepository.save(channel);

        return ChannelMapper.outputToInformation(channel);
    }

    public ChannelInformation delete_video(int channelId, int videoId, int userId) {
        //TODO
        //Create a function that deletes and existing video of the user channel
        Channel channel = channelRepository.findById(channelId).orElse(null);
        User user = userRepository.findById(userId).orElse(null);
        //Implement a function that deletes a video from the channel, if the user is the owner of the channel.
        if (channel == null || user == null)
            return null; // TODO Throw NotFoundException
        if (!channel.getSubscribers().contains(userId))
            return null; // TODO Throw BadRequestException
        channel.removeVideo(videoId);
        channelRepository.save(channel);
        return ChannelMapper.outputToInformation(channel);
    }
}
