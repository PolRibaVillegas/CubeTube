package com.tecnocampus.LS2.protube_back;

import com.tecnocampus.LS2.protube_back.domain.Channel;
import com.tecnocampus.LS2.protube_back.domain.User;
import com.tecnocampus.LS2.protube_back.persistance.ChannelRepository;
import com.tecnocampus.LS2.protube_back.persistance.UserRepository;
import com.tecnocampus.LS2.protube_back.services.VideoService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.Assert.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

@SpringBootTest({
        "pro_tube.store.dir=c:",
        "pro_tube.load_initial_data=false",
        "spring.datasource.url=jdbc:h2:mem:application-test;DB_CLOSE_DELAY=-1"
})
class ProtubeBackApplicationTests {

    @Autowired
    VideoService videoService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    ChannelRepository channelRepository;

    @Test
    void shouldStartApp() {
        Assertions.assertNotNull(videoService);
    }

    @Test
    void shouldGenerateUniqueUserAndChannelIdsFromTheDatabase() {
        User firstUser = userRepository.save(new User("first", "password", "first@example.test"));
        User secondUser = userRepository.save(new User("second", "password", "second@example.test"));
        Channel firstChannel = channelRepository.save(new Channel("first"));
        Channel secondChannel = channelRepository.save(new Channel("second"));

        assertNotEquals(firstUser.getUser_id(), secondUser.getUser_id());
        assertNotEquals(firstChannel.getChannel_id(), secondChannel.getChannel_id());
        assertNotNull(firstUser.getChannel());
        assertNotNull(secondUser.getChannel());
    }

}
