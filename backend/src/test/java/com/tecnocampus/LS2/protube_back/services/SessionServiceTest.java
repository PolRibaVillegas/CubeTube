package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Session;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.SessionRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SessionServiceTest {

    @Test
    void loginReplacesAnExistingSessionAfterVerifyingThePassword() {
        User user = new User("alice", "encoded-password", "alice@example.test");
        ReflectionTestUtils.setField(user, "user_id", 42);
        Session oldSession = new Session(42);
        SessionRepository sessionRepository = mock(SessionRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        when(userRepository.findByUsernameIgnoreCase("alice")).thenReturn(user);
        when(passwordEncoder.matches("secret", "encoded-password")).thenReturn(true);
        when(sessionRepository.findByUserId(42)).thenReturn(oldSession);
        when(sessionRepository.save(any(Session.class))).thenAnswer(invocation -> invocation.getArgument(0));
        SessionService service = new SessionService(sessionRepository, userRepository, passwordEncoder);

        SessionInformation loggedIn = service.LoginUser(" alice ", "secret");

        assertEquals(42, loggedIn.user_id());
        assertTrue(loggedIn.expiration_date().isAfter(LocalDate.now()));
        verify(sessionRepository).delete(oldSession);
        verify(sessionRepository).save(any(Session.class));
    }

    @Test
    void loginReturnsNullForBlankUnknownOrIncorrectCredentials() {
        SessionRepository sessionRepository = mock(SessionRepository.class);
        UserRepository userRepository = mock(UserRepository.class);
        PasswordEncoder passwordEncoder = mock(PasswordEncoder.class);
        User user = new User("alice", "encoded-password", "alice@example.test");
        when(userRepository.findByUsernameIgnoreCase("missing")).thenReturn(null);
        when(userRepository.findByUsernameIgnoreCase("alice")).thenReturn(user);
        when(passwordEncoder.matches("wrong", "encoded-password")).thenReturn(false);
        SessionService service = new SessionService(sessionRepository, userRepository, passwordEncoder);

        assertNull(service.LoginUser(" ", "secret"));
        assertNull(service.LoginUser("missing", "secret"));
        assertNull(service.LoginUser("alice", "wrong"));
        verify(sessionRepository, never()).save(any(Session.class));
    }

    @Test
    void activeSessionCheckReturnsLiveSessionsAndDeletesExpiredOnes() {
        UserRepository userRepository = mock(UserRepository.class);
        SessionRepository sessionRepository = mock(SessionRepository.class);
        User user = new User("alice", "password", "alice@example.test");
        Session active = new Session(42);
        Session expired = new Session(42);
        ReflectionTestUtils.setField(expired, "expirationDate", LocalDate.now().minusDays(1));
        when(userRepository.findById(42)).thenReturn(Optional.of(user));
        when(sessionRepository.findByUserId(42)).thenReturn(active, expired);
        SessionService service = new SessionService(
                sessionRepository, userRepository, mock(PasswordEncoder.class)
        );

        assertEquals(42, service.CheckActiveSession(42).user_id());
        assertNull(service.CheckActiveSession(42));
        assertFalse(active.isExpired());
        assertTrue(expired.isExpired());
        verify(sessionRepository).delete(expired);
    }

    @Test
    void logoutDeletesOnlyAnExistingUsersActiveSession() {
        UserRepository userRepository = mock(UserRepository.class);
        SessionRepository sessionRepository = mock(SessionRepository.class);
        User user = new User("alice", "password", "alice@example.test");
        Session session = new Session(42);
        when(userRepository.findById(42)).thenReturn(Optional.of(user));
        when(sessionRepository.findByUserId(42)).thenReturn(null, session);
        SessionService service = new SessionService(
                sessionRepository, userRepository, mock(PasswordEncoder.class)
        );

        assertNull(service.LogoutUser(99));
        assertNull(service.LogoutUser(42));
        assertEquals(42, service.LogoutUser(42).user_id());
        verify(sessionRepository).delete(session);
    }

    @Test
    void extendingAnActiveSessionRefreshesAndSavesItsExpiration() {
        UserRepository userRepository = mock(UserRepository.class);
        SessionRepository sessionRepository = mock(SessionRepository.class);
        User user = new User("alice", "password", "alice@example.test");
        Session session = new Session(42);
        ReflectionTestUtils.setField(session, "expirationDate", LocalDate.now().minusDays(1));
        when(userRepository.findById(42)).thenReturn(Optional.of(user));
        when(sessionRepository.findByUserId(42)).thenReturn(session);
        when(sessionRepository.save(session)).thenReturn(session);
        SessionService service = new SessionService(
                sessionRepository, userRepository, mock(PasswordEncoder.class)
        );

        SessionInformation extended = service.ExtendSession(42);

        assertEquals(LocalDate.now().plusWeeks(1), extended.expiration_date());
        verify(sessionRepository).save(session);
        assertNull(service.ExtendSession(99));
    }
}
