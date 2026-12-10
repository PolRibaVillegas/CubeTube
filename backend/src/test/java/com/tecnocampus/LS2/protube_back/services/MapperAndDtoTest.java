package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.domain.Comment;
import com.tecnocampus.LS2.protube_back.services.exceptions.BadRequestException;
import com.tecnocampus.LS2.protube_back.services.exceptions.NotFoundException;
import com.tecnocampus.LS2.protube_back.services.inputDTO.AvatarCommand;
import com.tecnocampus.LS2.protube_back.services.inputDTO.CommentCommand;
import com.tecnocampus.LS2.protube_back.services.inputDTO.SessionCommand;
import com.tecnocampus.LS2.protube_back.services.mapper.CommentMapper;
import com.tecnocampus.LS2.protube_back.services.mapper.SessionMapper;
import com.tecnocampus.LS2.protube_back.services.outputDTO.CommentInformation;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;

class MapperAndDtoTest {

    @Test
    void commentMapperConvertsBetweenCommandsDomainAndInformation() {
        Comment comment = CommentMapper.inputToDomain(new CommentCommand(7, 42, -1, "Comment text"));
        CommentInformation information = CommentMapper.outputToInformation(comment);

        assertEquals(42, information.user_id());
        assertEquals(-1, information.father_comment_id());
        assertEquals("Comment text", information.textt());
        assertEquals("", information.author());
        assertNull(information.avatar_url());
    }

    @Test
    void commentInformationOverloadsProvideTheDocumentedDefaults() {
        CommentInformation minimal = new CommentInformation(1, 2, -1, 0, "Text");
        CommentInformation withAuthor = new CommentInformation(2, 3, 1, 1, "Reply", "Ada", 123L);
        CommentInformation withAvatar =
                new CommentInformation(3, 4, 1, 2, "Reply", "Grace", 456L, "avatar");

        assertEquals("", minimal.author());
        assertEquals(0, minimal.timestamp());
        assertFalse(minimal.liked_by_current_user());
        assertEquals("Ada", withAuthor.author());
        assertNull(withAuthor.avatar_url());
        assertFalse(withAuthor.liked_by_current_user());
        assertEquals("avatar", withAvatar.avatar_url());
        assertFalse(withAvatar.liked_by_current_user());
    }

    @Test
    void commandRecordsAndSessionMapperPreserveTheirInputs() {
        AvatarCommand avatarCommand = new AvatarCommand("avatar-data");
        SessionCommand sessionCommand = new SessionCommand(42);

        assertEquals("avatar-data", avatarCommand.avatar_url());
        assertEquals(42, sessionCommand.user_id());
        assertEquals(42, SessionMapper.inputToDomain(sessionCommand).getUser_id());
    }

    @Test
    void serviceExceptionsKeepTheirMessages() {
        assertEquals("missing", new NotFoundException("missing").getMessage());
        assertEquals("invalid", new BadRequestException("invalid").getMessage());
    }
}
