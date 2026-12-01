package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.mapper.UserMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {
    // This class is responsible for handling user-related operations, such as registration, authentication, and user management.
    // It's the service layer that interacts with the data access layer (repositories) and provides business logic for user operations.

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Contructor injection of the UserRepository dependency

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Business logic methods for user operations

    @Transactional
    public UserInformation RegisterUser(UserCommand userCommand) {
        if (userCommand == null
                || userCommand.username() == null || userCommand.username().isBlank()
                || userCommand.email() == null || userCommand.email().isBlank()
                || userCommand.password() == null || userCommand.password().isBlank()) {
            throw new IllegalArgumentException("Username, email and password are required");
        }
        if (userRepository.existsByEmailIgnoreCase(userCommand.email())) {
            throw new IllegalArgumentException("Email is already registered");
        }
        if (userRepository.existsByUsernameIgnoreCase(userCommand.username())) {
            throw new IllegalArgumentException("Username is already registered");
        }

        User newUser = UserMapper.inputToDomain(userCommand);
        newUser.setPassword(passwordEncoder.encode(userCommand.password()));
        User savedUser = userRepository.save(newUser);

        return UserMapper.outputToInformation(savedUser);
    }

    @Transactional
    public void ensureChannelsForExistingUsers() {
        List<User> users = userRepository.findAll();
        for (User user : users) {
            if (user.getChannel() == null) {
                user.ensureChannel();
                userRepository.save(user);
            }
        }
    }

    public UserInformation getUser(int userId) {
        return userRepository.findById(userId)
                .map(UserMapper::outputToInformation)
                .orElse(null);
    }

    public User getDomainUser(int userId) {
        return userRepository.findById(userId).orElse(null);
    }

    public UserInformation LoginUser(String username, String password) {
        if (username == null || username.isBlank() || password == null || password.isBlank()) {
            return null;
        }
        User user = userRepository.findByUsernameIgnoreCase(username.trim());
        return user == null || user.getPassword() == null
                || !passwordEncoder.matches(password, user.getPassword())
                ? null
                : UserMapper.outputToInformation(user);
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

    @Transactional
    public UserInformation updateAvatar(int userId, String avatarUrl) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return null;
        user.setAvatarUrl(avatarUrl);
        return UserMapper.outputToInformation(userRepository.save(user));
    }
    public UserInformation ChangePassword(int user_id, String new_password) {
        User user_to_change = userRepository.findById(user_id).orElse(null);

        if (user_to_change != null) {
            user_to_change.setPassword(passwordEncoder.encode(new_password));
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
