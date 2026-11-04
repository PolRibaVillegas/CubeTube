package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.mapper.UserMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestParam;

@Service
public class UserService {
    // This class is responsible for handling user-related operations, such as registration, authentication, and user management.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for user operations.

    private final UserRepository userRepository;

    // Contructor injection of the UserRepository dependency

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Business logic methods for user operations

    public UserInformation RegisterUser(UserCommand userCommand) {
        User new_user = UserMapper.inputToDomain(userCommand);

        new_user = userRepository.save(new_user);

        return UserMapper.outputToInformation(new_user);
    }

    public UserInformation getUser(int userId) {
        return userRepository.findById(userId)
                .map(UserMapper::outputToInformation)
                .orElse(null);
    }

    public UserInformation LoginUser(String email, String password) {
        // TODO, preguntar al profesor como se implementa el login

        return null;
    }

    public UserInformation LogoutUser(int user_id) {
        // TODO, preguntar al profesor como se implementa el logout

        return null;
    }

    public UserInformation ChangeUsername(int user_id, String new_username) {
        User user_to_change = userRepository.findById(user_id).orElse(null);

        if (user_to_change != null) {
            user_to_change.setUsername(new_username);
            user_to_change = userRepository.save(user_to_change);
            return UserMapper.outputToInformation(user_to_change);
        }

        return null;
    }
    public UserInformation ChangePassword(int user_id, String new_password) {
        User user_to_change = userRepository.findById(user_id).orElse(null);

        if (user_to_change != null) {
            user_to_change.setPassword(new_password);
            user_to_change = userRepository.save(user_to_change);
            return UserMapper.outputToInformation(user_to_change);
        }

        return null;
    }

    public UserInformation DeleteAccount(int user_id) {
        User user_to_delete = userRepository.findById(user_id).orElse(null);

        if (user_to_delete != null) {
            userRepository.delete(user_to_delete);
            return UserMapper.outputToInformation(user_to_delete);
        }

        return null;
    }
}
