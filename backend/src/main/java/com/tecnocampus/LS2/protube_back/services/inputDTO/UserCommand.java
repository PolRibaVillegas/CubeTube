package com.tecnocampus.LS2.protube_back.services.inputDTO;

public record UserCommand (
        String username,
        String password,
        String email
){ }
