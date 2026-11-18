package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Session;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.SessionRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.mapper.SessionMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class SessionService {
    // This class is responsible for handling session-related operations, such as session management and user authentication.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for session operations.

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor injection of the SessionRepository dependency

    public SessionService(SessionRepository sessionRepository, UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public SessionInformation LoginUser(String username, String password) {
        User user = username == null || username.isBlank()
                ? null
                : userRepository.findByUsernameIgnoreCase(username.trim());

        if (user == null || password == null || user.getPassword() == null
                || !passwordEncoder.matches(password, user.getPassword()))
            return null; // User not found, return null or throw an exception

        Session session = sessionRepository.findByUserId(user.getUser_id());

        if (session != null){ // if session exist, delete it and create a new one, because the user is logging in again
            sessionRepository.delete(session);
        }

        // now we can create a new session for the user
        Session newSession = new Session(user.getUser_id());
        sessionRepository.save(newSession);

        return SessionMapper.outputToInformation(newSession);
    }

    public SessionInformation CheckActiveSession(int userId) {
        // first i have to see if there is a user with that id
        User user = userRepository.findById(userId).orElse(null);

        if (user == null)
            return null; // User not found, return null or throw an exception

        Session session = sessionRepository.findByUserId(userId);

        if (session == null)
            return null; // No active session found for the user

        if (session.isExpired()){
            sessionRepository.delete(session); // Delete the expired session
            return null; // Session is expired, return null or throw an exception
        }

        return SessionMapper.outputToInformation(session);
    }

    public SessionInformation LogoutUser(int userId) {
        // I have to search first if there is a user with that id
        User user = userRepository.findById(userId).orElse(null);

        if (user == null)
            return null; // User not found, return null or throw an exception

        Session session = sessionRepository.findByUserId(userId);

        if (session == null)
            return null; // No active session found for the user

        // if we got here, it means that the user exist and has a session, so we can delete the session
        sessionRepository.delete(session);

        return SessionMapper.outputToInformation(session);

    }

    public SessionInformation ExtendSession(int userId) {
        // I have to search first if there is a user with that id
        User user = userRepository.findById(userId).orElse(null);

        if (user == null)
            return null; // User not found, return null or throw an exception

        Session session = sessionRepository.findByUserId(userId);

        if (session == null)
            return null; // No active session found for the user

        // if we got here, it means that the user exist and has a session, so we can extend the session
        session.refreshExpirationDate();
        sessionRepository.save(session);

        return SessionMapper.outputToInformation(session);
    }
}
