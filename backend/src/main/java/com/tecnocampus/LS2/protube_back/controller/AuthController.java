package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.UserService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<UserInformation> login(@RequestBody UserCommand command, HttpSession session) {
        UserInformation user = userService.LoginUser(command.username(), command.password());
        if (user == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        session.setAttribute("userId", Integer.valueOf(user.user_id()));
        return ResponseEntity.ok(user);
    }

    @PostMapping("/register")
    public ResponseEntity<UserInformation> register(@RequestBody UserCommand command, HttpSession session) {
        UserInformation user = userService.RegisterUser(command);
        session.setAttribute("userId", Integer.valueOf(user.user_id()));
        return ResponseEntity.status(HttpStatus.CREATED).body(user);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void logout(HttpSession session) {
        session.invalidate();
    }

    @GetMapping("/me")
    public ResponseEntity<UserInformation> me(HttpSession session) {
        Integer userId = (Integer) session.getAttribute("userId");
        UserInformation user = userId == null ? null : userService.getUser(userId);
        return user == null ? ResponseEntity.status(HttpStatus.UNAUTHORIZED).build() : ResponseEntity.ok(user);
    }
}
