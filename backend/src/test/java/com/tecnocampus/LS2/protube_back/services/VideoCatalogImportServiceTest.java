package com.tecnocampus.LS2.protube_back.services;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.stubbing.Answer;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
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
