package com.tecnocampus.LS2.protube_back.services.mapper;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;

public class UserMapper {
    public static User inputToDomain(UserCommand userCommand) {
        return new User(userCommand.username(), userCommand.password(), userCommand.email());
    }

    public static UserInformation outputToInformation(User user) {
        return new UserInformation(
                String.valueOf(user.getUser_id()),
                user.getChannel() == null ? null : String.valueOf(user.getChannel().getChannel_id()),
                user.getUsername(),
                user.getEmail(),
                user.getAvatarUrl()
        );
    }
}