package com.tecnocampus.LS2.protube_back.services.mapper;

import com.tecnocampus.LS2.protube_back.domain.Session;
import com.tecnocampus.LS2.protube_back.services.inputDTO.SessionCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;

public class SessionMapper {
    public static Session inputToDomain(SessionCommand sessionCommand) {
        return new Session(sessionCommand.user_id());
    }

    public static SessionInformation outputToInformation(Session session) {
        return new SessionInformation(
                session.getToken(),
                session.getUser_id(),
                session.getExpirationDate()
        );
    }
}
