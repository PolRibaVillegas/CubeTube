package com.tecnocampus.LS2.protube_back.controller;

import com.tecnocampus.LS2.protube_back.services.ChannelService;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import com.tecnocampus.LS2.protube_back.services.inputDTO.ChannelCommand;
import com.tecnocampus.LS2.protube_back.services.outputDTO.ChannelInformation;
import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.mock.web.MockPart;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMultipartHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.LinkedList;
import java.nio.charset.StandardCharsets;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class ChannelControllerMockMvcTest {

    private static final ChannelInformation CHANNEL =
            new ChannelInformation("9", "My channel", "Description", 2, 1, new LinkedList<>(), new LinkedList<>());

    @Mock
    private ChannelService channelService;

    @Mock
    private VideoService videoService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new ChannelController(channelService, videoService)).build();
    }

    @Test
    void readsAndCreatesChannelsForAnAuthenticatedUser() throws Exception {
        when(channelService.getChannel(9)).thenReturn(CHANNEL);
        when(channelService.getChannelForUser(42)).thenReturn(CHANNEL);
        when(channelService.createChannel(42, new ChannelCommand("My channel", "Description"))).thenReturn(CHANNEL);
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);

        mockMvc.perform(get("/api/channels/9"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.channel_name").value("My channel"));
        mockMvc.perform(get("/api/channels/me").session(session))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/channels")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"channel_name":"My channel","channel_description":"Description"}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(get("/api/channels/me"))
                .andExpect(status().isUnauthorized());

        verify(channelService).getChannel(9);
        verify(channelService).getChannelForUser(42);
        verify(channelService).createChannel(42, new ChannelCommand("My channel", "Description"));
    }

    @Test
    void updatesAndRenamesOnlyOwnedChannels() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        when(channelService.ownsChannel(42, 9)).thenReturn(true);
        when(channelService.updateChannel(9, new ChannelCommand("New name", "New description")))
                .thenReturn(CHANNEL);
        when(channelService.change_name(9, "New name")).thenReturn(CHANNEL);
        when(channelService.change_description(9, "New description")).thenReturn(CHANNEL);

        mockMvc.perform(put("/api/channels/9")
                        .session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"channel_name":"New name","channel_description":"New description"}
                                """))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/channels/change_name")
                        .session(session)
                        .param("channel_id", "9")
                        .param("new_name", "New name"))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/channels/change_description")
                        .session(session)
                        .param("channel_id", "9")
                        .param("new_description", "New description"))
                .andExpect(status().isOk());

        MockHttpSession anotherUser = new MockHttpSession();
        anotherUser.setAttribute("userId", 13);
        when(channelService.ownsChannel(13, 9)).thenReturn(false);
        mockMvc.perform(put("/api/channels/9")
                        .session(anotherUser)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"channel_name":"New name","channel_description":"New description"}
                                """))
                .andExpect(status().isForbidden());
        verify(channelService).updateChannel(9, new ChannelCommand("New name", "New description"));
        verify(channelService).change_name(9, "New name");
        verify(channelService).change_description(9, "New description");
    }

    @Test
    void subscribesAndUnsubscribesTheSessionUser() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        when(channelService.subscribe(9, 42)).thenReturn(CHANNEL);
        when(channelService.unsubscribe(9, 42)).thenReturn(CHANNEL);

        mockMvc.perform(post("/api/channels/subscribe").session(session).param("channel_id", "9"))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/channels/unsubscribe").session(session).param("channel_id", "9"))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/channels/subscribe").param("channel_id", "9"))
                .andExpect(status().isUnauthorized());

        verify(channelService).subscribe(9, 42);
        verify(channelService).unsubscribe(9, 42);
    }

    @Test
    void uploadsToAnOwnedChannelAndDelegatesLegacyVideoOperations() throws Exception {
        MockHttpSession session = new MockHttpSession();
        session.setAttribute("userId", 42);
        MockMultipartFile file = new MockMultipartFile("file", "lesson.mp4", "video/mp4", new byte[] {1, 2});
        VideosInformation video =
                new VideosInformation("7", "Lesson", "Description", "/media/7.mp4", 20, 0, 0);
        when(channelService.ownsChannel(42, 9)).thenReturn(true);
        when(videoService.uploadVideo(file, null, "Lesson", "Description", "42", "20")).thenReturn(video);
        when(channelService.create_video(new ChannelCommand("My channel", "Description"), 9, "Lesson", 20, 42))
                .thenReturn(CHANNEL);
        when(channelService.delete_video(9, 7, 42)).thenReturn(CHANNEL);

        MockMultipartHttpServletRequestBuilder upload = multipart("/api/channels/9/videos")
                .file(file)
                .part(new MockPart("title", "Lesson".getBytes(StandardCharsets.UTF_8)))
                .part(new MockPart("description", "Description".getBytes(StandardCharsets.UTF_8)))
                .part(new MockPart("duration", "20".getBytes(StandardCharsets.UTF_8)));
        mockMvc.perform(upload.session(session))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.video_id").value("7"));
        mockMvc.perform(post("/api/channels/legacy-video")
                        .param("channel_id", "9")
                        .param("video_name", "Lesson")
                        .param("duration", "20")
                        .param("user_id", "42")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"channel_name":"My channel","channel_description":"Description"}
                                """))
                .andExpect(status().isCreated());
        mockMvc.perform(put("/api/channels/delete_video")
                        .param("channel_id", "9")
                        .param("video_id", "7")
                        .param("user_id", "42"))
                .andExpect(status().isOk());

        verify(videoService).uploadVideo(file, null, "Lesson", "Description", "42", "20");
        verify(channelService).create_video(new ChannelCommand("My channel", "Description"), 9, "Lesson", 20, 42);
        verify(channelService).delete_video(9, 7, 42);
    }
}
