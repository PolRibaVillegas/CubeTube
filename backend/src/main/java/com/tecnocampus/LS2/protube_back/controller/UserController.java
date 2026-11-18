package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.UserService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import com.tecnocampus.LS2.protube_back.services.inputDTO.AvatarCommand;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpSession;

@RestController
@RequestMapping("/api/users")
public class UserController {
    // This class will work as an api rest controller.
    // This one will be used to manage the users of the application.

    private final UserService userService;
    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/{user_id}")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation GetUser(@PathVariable int user_id) {
        return userService.getUser(user_id);
    }

    @PutMapping("/{user_id}/avatar")
    public ResponseEntity<UserInformation> updateAvatar(
            @PathVariable int user_id,
            @RequestBody AvatarCommand command,
            HttpSession session
    ) {
        Integer sessionUserId = (Integer) session.getAttribute("userId");
        if (sessionUserId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        if (sessionUserId != user_id) return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        UserInformation updated = userService.updateAvatar(user_id, command.avatar_url());
        return updated == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(updated);
    }

    // 1. As a user, I wanna be able to register in the application
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserInformation RegisterUser(@RequestBody UserCommand userCommand, HttpSession session) {
        UserInformation user = userService.RegisterUser(userCommand);
        session.setAttribute("userId", Integer.valueOf(user.user_id()));
        return user;
    }
    // 2. As a user, I want to log in to my current session
    @PostMapping("/login")
    public ResponseEntity<UserInformation> LoginUser(@RequestParam String username, @RequestParam String password, HttpSession session) {
        UserInformation user = userService.LoginUser(username, password);
        if (user != null) session.setAttribute("userId", Integer.valueOf(user.user_id()));
        return user == null ? ResponseEntity.status(HttpStatus.UNAUTHORIZED).build() : ResponseEntity.ok(user);
    }

    // 3. As a registerer user I want to close my actual session
    @PutMapping("/logout")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation LogoutUser(@RequestParam int user_id) {
        return userService.LogoutUser(user_id);
    }
    // 4. As a registered user, I want to change my username
    @PutMapping("/change_username")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation ChangeUsername(@RequestParam int user_id, @RequestParam String new_username) {
        return userService.ChangeUsername(user_id, new_username);
    }
    // 5. As a registered user, I want to change my password
    @PutMapping("/change_password")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation ChangePassword(@RequestParam int user_id, @RequestParam String new_password) {
        return userService.ChangePassword(user_id, new_password);
    }

    // 6. As a registered user, I want to delete my account
    @DeleteMapping("/delete_account")
    @ResponseStatus(HttpStatus.OK)
    public UserInformation DeleteAccount(@RequestParam int user_id) {
        return userService.DeleteAccount(user_id);
        }
    }
