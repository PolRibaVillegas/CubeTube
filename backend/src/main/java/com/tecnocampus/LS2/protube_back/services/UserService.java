package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.mapper.UserMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;

@Service
public class UserService {
    // This class is responsible for handling user-related operations, such as registration, authentication, and user management.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for user operations.

    public UserInformation RegisterUser(UserCommand userCommand) {
        User new_user = UserMapper.inputToDomain(userCommand);

        // TODO: Implement the logic to register a new user using the provided userCommand
        // For example, you might want to save the new_user to a database or perform additional validation.
        // After successfully registering the user, you can return the UserInformation object.

        return UserMapper.outputToInformation(new_user);
    }
    public UserInformation LoginUser(String email, String password) {
        return null;
        //TODO
    }
    public UserInformation LogoutUser(int user_id) {
        return null;
        //TODO
    }
    public UserInformation ChangeUsername(int user_id, String new_username) {
        return null;
        //TODO
    }
    public UserInformation ChangePassword(int user_id, String new_password) {
        return null;
        //TODO
    }
    public UserInformation DeleteAccount(int user_id) {
        return null;
        //TODO
    }
}
