package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.stubbing.Answer;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class VideoCatalogImportServiceTest {

    @Test
    void shouldCreateOneUserAndAssociateAllTheirVideos(@TempDir Path storeDirectory) throws IOException {
        writeMetadata(storeDirectory, "1.json", 1, "Bruno Mars");
        writeMetadata(storeDirectory, "2.json", 2, "Bruno Mars");

        UserRepository userRepository = mock(UserRepository.class);
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        AtomicReference<User> importedUser = new AtomicReference<>();
        when(userRepository.findByUsernameIgnoreCase("Bruno Mars"))
                .thenAnswer(invocation -> importedUser.get());
        when(userRepository.save(any(User.class)))
                .thenAnswer((Answer<User>) invocation -> {
                    importedUser.set(invocation.getArgument(0));
                    return importedUser.get();
                });

        VideoCatalogImportService service = new VideoCatalogImportService(
                storeDirectory.toString(),
                new ObjectMapper(),
                userRepository,
                channelRepository
        );

        service.synchronizeVideosWithChannels();
        service.synchronizeVideosWithChannels();

        assertEquals(2, importedUser.get().getChannel().getVideos().size());
        assertEquals(2, importedUser.get().getChannel().getVideos().stream()
                .filter(videoId -> videoId == 1 || videoId == 2)
                .count());
        verify(userRepository, times(1)).save(any(User.class));
        verify(channelRepository, times(3)).save(any());
    }

    @Test
    void shouldCreateChannelsAndLinkLegacyCommentAuthorsToTheirUsers(@TempDir Path storeDirectory) throws IOException {
        Files.writeString(storeDirectory.resolve("7.json"), """
                {
                  "id": 7,
                  "title": "Test video",
                  "user": "Video Owner",
                  "meta": {
                    "comments": [
                      {
                        "author": "Legacy Commenter",
                        "text": "Great video"
                      }
                    ]
                  }
                }
                """);

        UserRepository userRepository = mock(UserRepository.class);
        ChannelRepository channelRepository = mock(ChannelRepository.class);
        Map<String, User> usersByName = new HashMap<>();
        AtomicInteger nextUserId = new AtomicInteger(1);
        when(userRepository.findByUsernameIgnoreCase(anyString()))
                .thenAnswer(invocation -> usersByName.get(((String) invocation.getArgument(0)).toLowerCase()));
        /*when(userRepository.findById(anyInt()))
                .thenAnswer(invocation -> usersByName.values().stream()
                        .filter(user -> user.getUser_id() == invocation.getArgument(0))
                        .findFirst());*/
        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> {
                    User user = invocation.getArgument(0);
                    if (user.getUser_id() == 0) {
                        ReflectionTestUtils.setField(user, "user_id", nextUserId.getAndIncrement());
                    }
                    usersByName.put(user.getUsername().toLowerCase(), user);
                    return user;
                });
        when(channelRepository.save(any(Channel.class))).thenAnswer(invocation -> invocation.getArgument(0));

        VideoCatalogImportService service = new VideoCatalogImportService(
                storeDirectory.toString(),
                new ObjectMapper(),
                userRepository,
                channelRepository
        );

        service.synchronizeLegacyCommentAuthors();
        service.synchronizeLegacyCommentAuthors();
        service.synchronizeVideosWithChannels();

        User commenter = usersByName.get("legacy commenter");
        assertEquals(2, usersByName.size());
        assertEquals("Legacy Commenter's channel", commenter.getChannel().getChannel_name());
        assertEquals("", commenter.getChannel().getChannel_description());
        assertEquals(0, commenter.getChannel().getVideos().size());

        int linkedUserId = new ObjectMapper().readTree(storeDirectory.resolve("7.json").toFile())
                .path("meta").path("comments").get(0).path("user_id").asInt();
        assertEquals(commenter.getUser_id(), linkedUserId);
    }

    private void writeMetadata(Path directory, String fileName, int id, String username) throws IOException {
        Files.writeString(directory.resolve(fileName), """
                {
                  "id": %d,
                  "title": "Test video",
                  "user": "%s"
                }
                """.formatted(id, username));
    }
}
