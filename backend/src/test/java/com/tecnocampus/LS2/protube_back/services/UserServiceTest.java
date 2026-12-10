package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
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

    @Test
    void shouldRegisterUserWithAnEncodedPassword() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(passwordEncoder.encode("plain-password")).thenReturn("encoded-password");
        UserService service = new UserService(userRepository, passwordEncoder);

        UserInformation registered = service.RegisterUser(
                new UserCommand("new-user", "plain-password", "new@example.test")
        );

        assertEquals("new-user", registered.username());
        assertEquals("new@example.test", registered.email());
        verify(userRepository).save(argThat(user -> user.getPassword().equals("encoded-password")));
    }

    @Test
    void shouldRejectRegistrationWithAnAlreadyRegisteredEmail() {
        UserRepository userRepository = mock(UserRepository.class);
        when(userRepository.existsByEmailIgnoreCase("used@example.test")).thenReturn(true);
        UserService service = new UserService(userRepository, mock(PasswordEncoder.class));

        assertThrows(IllegalArgumentException.class, () -> service.RegisterUser(
                new UserCommand("new-user", "password", "used@example.test")
        ));

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void shouldAuthenticateUserWithMatchingPassword() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        User user = new User("Alice", "encoded-password", "alice@example.test");
        when(userRepository.findByUsernameIgnoreCase("Alice")).thenReturn(user);
        when(passwordEncoder.matches("password", "encoded-password")).thenReturn(true);
        UserService service = new UserService(userRepository, passwordEncoder);

        UserInformation authenticated = service.LoginUser(" Alice ", "password");

        assertEquals("Alice", authenticated.username());
        assertEquals("alice@example.test", authenticated.email());
        verify(passwordEncoder).matches("password", "encoded-password");
    }

    @Test
    void shouldReturnNullWhenLoginCredentialsDoNotMatch() {
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        User user = new User("Alice", "encoded-password", "alice@example.test");
        when(userRepository.findByUsernameIgnoreCase("Alice")).thenReturn(user);
        when(passwordEncoder.matches("wrong-password", "encoded-password")).thenReturn(false);
        UserService service = new UserService(userRepository, passwordEncoder);

        assertNull(service.LoginUser("Alice", "wrong-password"));
    }

    @Test
    void shouldRejectRegistrationWithMissingRequiredFields() {
        UserService service = new UserService(mock(UserRepository.class), mock(PasswordEncoder.class));

        assertThrows(IllegalArgumentException.class,
                () -> service.RegisterUser(new UserCommand(" ", "password", "user@example.test")));
    }
}
