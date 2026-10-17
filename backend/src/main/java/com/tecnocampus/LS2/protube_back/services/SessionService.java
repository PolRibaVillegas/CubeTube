package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.persistance.SessionRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;
import org.springframework.stereotype.Service;

@Service
public class SessionService {
    // This class is responsible for handling session-related operations, such as session management and user authentication.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for session operations.

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    // Constructor injection of the SessionRepository dependency

    public SessionService(SessionRepository sessionRepository, UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    public SessionInformation LoginUser(String email, String password) {
        return null; // TODO
    }

    public SessionInformation CheckActiveSession(int userId) {
        return null; // TODO
    }

    public SessionInformation LogoutUser() {
        return null; // TODO
    }

    public SessionInformation ExtendSession(int userId) {
        return null; // TODO
    }
}
