package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.SessionService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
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

    // As a registered user, with a not active session, I want to log in
    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation LoginUser(@RequestParam String email, @RequestParam String password) {
        return userService.LoginUser(email, password);
    }
}
