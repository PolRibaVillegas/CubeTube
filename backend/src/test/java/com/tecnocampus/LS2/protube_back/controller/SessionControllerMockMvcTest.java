package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.SessionService;
import com.tecnocampus.LS2.protube_back.services.outputDTO.SessionInformation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class SessionControllerMockMvcTest {

    @Mock
    private SessionService sessionService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new SessionController(sessionService)).build();
    }

    @Test
    void delegatesSessionOperationsAndReturnsTheirResults() throws Exception {
        SessionInformation information = new SessionInformation("session-token", 42, LocalDate.now().plusDays(7));
        when(sessionService.CheckActiveSession(42)).thenReturn(information);
        when(sessionService.LoginUser("alice", "secret")).thenReturn(information);
        when(sessionService.LogoutUser(42)).thenReturn(information);
        when(sessionService.ExtendSession(42)).thenReturn(information);

        mockMvc.perform(get("/api/sessions/active").param("user_id", "42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user_id").value(42));
        mockMvc.perform(post("/api/sessions/login")
                        .param("username", "alice")
                        .param("password", "secret"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.session_token").value("session-token"));
        mockMvc.perform(put("/api/sessions/logout").param("user_id", "42"))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/sessions/extend").param("user_id", "42"))
                .andExpect(status().isOk());

        verify(sessionService).CheckActiveSession(42);
        verify(sessionService).LoginUser("alice", "secret");
        verify(sessionService).LogoutUser(42);
        verify(sessionService).ExtendSession(42);
    }
}
