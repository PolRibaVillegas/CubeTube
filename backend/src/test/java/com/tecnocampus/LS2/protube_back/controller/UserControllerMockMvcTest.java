package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.UserService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.UserCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.UserInformation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class UserControllerMockMvcTest {

    private static final UserInformation USER =
            new UserInformation("42", "9", "alice", "alice@example.test", "avatar-data");

    @Mock
    private UserService userService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new UserController(userService)).build();
    }

    @Test
    void getsUserAndUpdatesOnlyTheAuthenticatedUsersAvatar() throws Exception {
        when(userService.getUser(42)).thenReturn(USER);
        when(userService.updateAvatar(42, "new-avatar")).thenReturn(USER);
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);

        mockMvc.perform(get("/api/users/42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"));
        mockMvc.perform(put("/api/users/42/avatar")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"avatar_url":"new-avatar"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.avatar_url").value("avatar-data"));
        mockMvc.perform(put("/api/users/42/avatar")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"avatar_url":"new-avatar"}
                                """))
                .andExpect(status().isUnauthorized());

        MockHttpSession anotherUser = new MockHttpSession();
        anotherUser.setAttribute("userId", 13);
        mockMvc.perform(put("/api/users/42/avatar")
                        .session(anotherUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"avatar_url":"new-avatar"}
                                """))
                .andExpect(status().isForbidden());
        verify(userService).getUser(42);
        verify(userService).updateAvatar(42, "new-avatar");
    }

    @Test
    void registerAndLoginReturnTheUserAndPopulateTheSession() throws Exception {
        UserCommand command = new UserCommand("alice", "secret", "alice@example.test");
        when(userService.RegisterUser(command)).thenReturn(USER);
        when(userService.LoginUser("alice", "secret")).thenReturn(USER);
        MockHttpSession registerSession = new MockHttpSession();

        mockMvc.perform(post("/api/users/register")
                        .session(registerSession)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"username":"alice","password":"secret","email":"alice@example.test"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user_id").value("42"));
        assertEquals(42, registerSession.getAttribute("userId"));

        MockHttpSession loginSession = new MockHttpSession();
        mockMvc.perform(post("/api/users/login")
                        .session(loginSession)
                        .param("username", "alice")
                        .param("password", "secret"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("alice"));
        assertEquals(42, loginSession.getAttribute("userId"));
        verify(userService).RegisterUser(command);
        verify(userService).LoginUser("alice", "secret");
    }

    @Test
    void delegatesAccountManagementEndpointsToTheService() throws Exception {
        when(userService.LogoutUser(42)).thenReturn(USER);
        when(userService.ChangeUsername(42, "new-name")).thenReturn(USER);
        when(userService.ChangePassword(42, "new-password")).thenReturn(USER);
        when(userService.DeleteAccount(42)).thenReturn(USER);

        mockMvc.perform(put("/api/users/logout").param("user_id", "42")).andExpect(status().isOk());
        mockMvc.perform(put("/api/users/change_username")
                        .param("user_id", "42")
                        .param("new_username", "new-name"))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/users/change_password")
                        .param("user_id", "42")
                        .param("new_password", "new-password"))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/users/delete_account").param("user_id", "42"))
                .andExpect(status().isOk());

        verify(userService).LogoutUser(42);
        verify(userService).ChangeUsername(42, "new-name");
        verify(userService).ChangePassword(42, "new-password");
        verify(userService).DeleteAccount(42);
    }
}
