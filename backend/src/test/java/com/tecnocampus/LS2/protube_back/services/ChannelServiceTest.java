package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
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
}
