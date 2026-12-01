package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.*;

class UserServiceTest {

    @Test
    void shouldGiveNewUsersAnEmptyDefaultChannel() {
        User user = new User("new-user", "password", "new@example.test");

        assertNotNull(user.getChannel());
        assertEquals("new-user's channel", user.getChannel().getChannel_name());
        assertEquals("", user.getChannel().getChannel_description());
        assertEquals(0, user.getChannel().getVideos().size());
    }

    @Test
    void shouldCreateDefaultChannelsForExistingUsersWithoutOne() {
        User user = new User("legacy", "password", "legacy@example.test");
        ReflectionTestUtils.setField(user, "channel", null);
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.findAll()).thenReturn(List.of(user));

        UserService service = new UserService(userRepository, mock(PasswordEncoder.class));

        service.ensureChannelsForExistingUsers();

        assertNotNull(user.getChannel());
        assertEquals("legacy's channel", user.getChannel().getChannel_name());
        assertEquals("", user.getChannel().getChannel_description());
        verify(userRepository).save(user);
    }
}
