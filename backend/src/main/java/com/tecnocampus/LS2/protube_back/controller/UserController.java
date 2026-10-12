package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.UserService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {
    // This class will work as an api rest controller.
    // This one will be used to manage the users of the application.

    private final UserService userService;
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // 1. As a user, I wanna be able to register in the application
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserInformation RegisterUser(@RequestBody UserCommand userCommand) {
        return userService.RegisterUser(userCommand);
    }
    // 3. As a user, I want to log in to my current session
    @PostMapping("/login")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation LoginUser(@RequestParam String email, String password) {
        return userService.LoginUser(email, password);
    }

    // 3. As a registerer user I want to close my actual session
    @PutMapping("/logout")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation LogoutUser(@RequestParam int user_id) {
        return userService.LogoutUser(user_id);
    }
}
