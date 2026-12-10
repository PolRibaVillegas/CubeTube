package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class ChannelServiceTest {

    @Test
    void shouldUpdateChannelNameAndDescriptionTogether() {
        Channel channel = new Channel("Old name", "Old description");
        ReflectionTestUtils.setField(channel, "channel_id", 5);
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        when(channelRepository.findById(5)).thenReturn(Optional.of(channel));
        when(channelRepository.save(channel)).thenReturn(channel);
        ChannelService service = new ChannelService(channelRepository, mock(UserRepository.class));

        ChannelInformation updated = service.updateChannel(5, new ChannelCommand(" New name ", " New description "));

        assertEquals("New name", updated.channel_name());
        assertEquals("New description", updated.channel_description());
        verify(channelRepository).save(channel);
    }

    @Test
    void shouldRejectBlankChannelNames() {
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        ChannelService service = new ChannelService(channelRepository, mock(UserRepository.class));

        assertEquals(null, service.updateChannel(5, new ChannelCommand(" ", "Description")));
        verify(channelRepository, never()).save(any(Channel.class));
    }

    @Test
    void shouldCreateAChannelForAnExistingUserWithoutOne() {
        User user = new User("new-user", "password", "new@example.test");
        ReflectionTestUtils.setField(user, "channel", null);
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findById(5)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);
        ChannelService service = new ChannelService(mock(ChannelRepository.class), userRepository);

        ChannelInformation created = service.createChannel(5, new ChannelCommand("My channel", "Description"));

        assertEquals("My channel", created.channel_name());
        assertEquals("Description", created.channel_description());
        assertEquals("My channel", user.getChannel().getChannel_name());
        verify(userRepository).save(user);
    }

    @Test
    void shouldReturnAUsersChannelAndCheckOwnership() {
        User user = new User("owner", "password", "owner@example.test");
        ReflectionTestUtils.setField(user.getChannel(), "channel_id", 9);
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        when(channelRepository.findById(9)).thenReturn(Optional.of(user.getChannel()));
        when(userRepository.findById(5)).thenReturn(Optional.of(user));
        ChannelService service = new ChannelService(channelRepository, userRepository);

        assertEquals("owner's channel", service.getChannel(9).channel_name());
        assertEquals("owner's channel", service.getChannelForUser(5).channel_name());
        assertTrue(service.ownsChannel(5, 9));
        assertFalse(service.ownsChannel(5, 10));
        assertNull(service.getChannel(10));
    }

    @Test
    void shouldSubscribeAndUnsubscribeAUser() {
        Channel channel = new Channel("Channel");
        ReflectionTestUtils.setField(channel, "channel_id", 9);
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        when(channelRepository.findById(9)).thenReturn(Optional.of(channel));
        when(userRepository.findById(5)).thenReturn(Optional.of(new User("viewer", "password", "viewer@example.test")));
        when(channelRepository.save(channel)).thenReturn(channel);
        ChannelService service = new ChannelService(channelRepository, userRepository);

        ChannelInformation subscribed = service.subscribe(9, 5);
        ChannelInformation unsubscribed = service.unsubscribe(9, 5);

        assertEquals(1, subscribed.total_subscribers());
        assertEquals(0, unsubscribed.total_subscribers());
        verify(channelRepository, times(2)).save(channel);
    }

    @Test
    void shouldChangeChannelNameAndDescription() {
        Channel channel = new Channel("Original", "Original description");
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        when(channelRepository.findById(9)).thenReturn(Optional.of(channel));
        when(channelRepository.save(channel)).thenReturn(channel);
        ChannelService service = new ChannelService(channelRepository, mock(UserRepository.class));

        ChannelInformation renamed = service.change_name(9, "Renamed");
        ChannelInformation described = service.change_description(9, "New description");

        assertEquals("Renamed", renamed.channel_name());
        assertEquals("New description", described.channel_description());
        assertNull(service.change_name(10, "Missing"));
    }
}
