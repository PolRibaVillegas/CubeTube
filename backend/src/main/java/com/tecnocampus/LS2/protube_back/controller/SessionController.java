package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.SessionService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.jacoco.core.data.SessionInfo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {
    // This class will work as an API REST controller.
    // This one will be used to manage the sessions of the application.

    private final SessionService sessionService;

    // Constructor injection of the SessionService dependency

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    // I want to see if for a given user, there is an active session
    @GetMapping("/active")
    @ResponseStatus(HttpStatus.OK)
    public SessionInformation CheckActiveSession(@RequestParam int user_id) {
        return sessionService.CheckActiveSession(user_id);
    }

    // As a registered user, with a not active session, I want to log in
    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public SessionInformation Login(@RequestParam String username, @RequestParam String password) {
        return sessionService.LoginUser(username, password);
    }

    // As a registered user, with an active session, I want to log out
    @PutMapping("/logout")
    @ResponseStatus(HttpStatus.OK)
    public SessionInformation Logout(@RequestParam int user_id) {
        return sessionService.LogoutUser(user_id);
    }

    // As a registered user, with an active session, I want to extend my deadtime session
    @PutMapping("/extend")
    @ResponseStatus(HttpStatus.OK)
    public SessionInformation ExtendSession(@RequestParam int user_id) {
        return sessionService.ExtendSession(user_id);
    }
}
