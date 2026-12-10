package com.tecnocampus.LS2.protube_back.domain;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DomainModelTest {

    @Test
    void channelAddsRemovesAndResetsVideosAndSubscribers() {
        Channel channel = new Channel("Channel", "Description");
        channel.addVideo(3);
        channel.addSubscriber(9);

        assertEquals(List.of(3), channel.getVideos());
        assertEquals(List.of(9), channel.getSubscribers());

        channel.removeVideo(3);
        channel.removeSubscriber(9);
        assertTrue(channel.getVideos().isEmpty());
        assertTrue(channel.getSubscribers().isEmpty());

        channel.addVideo(4);
        channel.addSubscriber(10);
        channel.ResetChannel();
        assertTrue(channel.getVideos().isEmpty());
        assertTrue(channel.getSubscribers().isEmpty());
    }

    @Test
    void commentsTrackParentAndToggleLikesForEachUser() {
        Comment root = new Comment("Root", 0, -1);
        Comment reply = new Comment("Reply", 1, root.getComment_id());

        assertFalse(root.hasFaterComment());
        assertTrue(reply.hasFaterComment());
        root.like(0);
        root.like(0);
        root.like(1);

        assertTrue(root.isLikedByUser(1));
        assertFalse(root.isLikedByUser(0));
        assertEquals(1, root.getLikes());
    }

    @Test
    void commentSectionRemovesAndResetsCommentIds() {
        CommentSection section = new CommentSection();
        section.addComment(0);
        section.addComment(1);
        section.removeComment(0);

        assertEquals(List.of(1), section.getComments());
        section.ResetCommentSection();
        assertTrue(section.getComments().isEmpty());
    }

    @Test
    void analyticsTrackAndResetViewsLikesAndComments() {
        VideoAnalytics analytics = new VideoAnalytics();
        analytics.addView();
        analytics.addLike();
        analytics.addComment();
        analytics.removeLike();
        analytics.removeComment();
        analytics.removeLike();
        analytics.removeComment();

        assertEquals(List.of(LocalDate.now()), analytics.getViews());
        assertEquals(0, analytics.getLikes());
        assertEquals(0, analytics.getComments());

        analytics.addLike();
        analytics.addComment();
        analytics.ResetAnalytics();
        assertTrue(analytics.getViews().isEmpty());
        assertEquals(0, analytics.getLikes());
        assertEquals(0, analytics.getComments());
    }

    @Test
    void videoMethodsUpdateItsCommentSectionAndAnalytics() {
        Video video = new Video("Test video", 90);
        video.addComment(0);
        video.addLikeComment(0);
        video.addView();
        video.addLike();

        assertEquals(List.of(0), video.getComment_section().getComments());
        assertEquals(1, video.getAnalytics().getViews().size());
        assertEquals(1, video.getAnalytics().getLikes());

        video.removeComment(0);
        video.ResetVideo();
        assertTrue(video.getComment_section().getComments().isEmpty());
        assertTrue(video.getAnalytics().getViews().isEmpty());
        assertEquals(0, video.getAnalytics().getLikes());
    }

    @Test
    void videoReproducerTracksPlaybackAndCompletion() {
        VideoReproducer reproducer = new VideoReproducer();
        assertFalse(reproducer.hasVideo());
        assertFalse(reproducer.isVideoFinished());

        Video video = new Video("Short video", 30);
        reproducer.setVideo(video);
        reproducer.setReproduction_time(30);
        reproducer.play();

        assertTrue(reproducer.hasVideo());
        assertTrue(reproducer.isPlaying());
        assertTrue(reproducer.isVideoFinished());

        reproducer.pause();
        reproducer.setVideo(new Video("Another video", 60));
        assertFalse(reproducer.isPlaying());
        assertFalse(reproducer.isVideoFinished());
        assertEquals(0, reproducer.getReproduction_time());
    }

    @Test
    void sessionsExposeAUniqueTokenAndRefreshTheirExpiration() {
        Session session = new Session(42);

        assertNotNull(session.getToken());
        assertEquals(42, session.getUser_id());
        assertFalse(session.isExpired());

        ReflectionTestUtils.setField(session, "expirationDate", LocalDate.now().minusDays(1));
        assertTrue(session.isExpired());
        session.refreshExpirationDate();
        assertEquals(LocalDate.now().plusWeeks(1), session.getExpirationDate());
        assertFalse(session.isExpired());
    }
}
