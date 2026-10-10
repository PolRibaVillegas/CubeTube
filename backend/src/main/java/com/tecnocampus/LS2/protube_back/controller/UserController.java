package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.UserService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {
    // This class will work as an api rest controller.
    // This one will be used to manage the users of the application.

    // This controller uses the UserService
    UserService userService;

    // Contructor Method

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // 1. As a user, I wanna be able to register in the application
    // TODO
    @PostMapping("username/password/email")
    public void RegisterUser(){
        userService.RegisterUser(//*Aquí deneria pasarle el username, la password y el email*//);
    }
}
