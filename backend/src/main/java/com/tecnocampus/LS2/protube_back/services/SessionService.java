package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.persistance.SessionRepository;
import org.springframework.stereotype.Service;

@Service
public class SessionService {
    // This class is responsible for handling session-related operations, such as session management and user authentication.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for session operations.

    private final SessionRepository sessionRepository;

    // Constructor injection of the SessionRepository dependency

    public SessionService(SessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }


}
