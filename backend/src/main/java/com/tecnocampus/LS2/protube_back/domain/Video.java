package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Setter;
import lombok.Getter;

@Entity
public class Video {
    // A video is a class that represents a video in the system.
    // It has a name, a duration, a comment section, and analytics.
    // The video has a unique id for the database.

    @Id
    @Getter
    private int video_id;
    @Getter
    @Setter
    private String video_name;
    @Getter
    private float duration;
    @Getter
    @OneToOne
    @JoinColumn(name = "comment_section_comment_section_id")
    private CommentSection comment_section;
    @Getter
    @OneToOne
    @JoinColumn(name = "analytics_analytics_id")
    private VideoAnalytics analytics;

    // Static atribute to keep track of the next video id to be assigned
    private static int nextVideoId = 0;

    // Constructor Method:

    public Video() {
        this.video_id = nextVideoId++;
        this.video_name = "Lorem ipsum";
        this.duration = 0.0f;

        this.comment_section = new CommentSection();
        this.analytics = new VideoAnalytics();
    }

    public Video(String video_name, float duration) {
        this.video_id = nextVideoId++;
        this.video_name = video_name;
        this.duration = duration;

        this.comment_section = new CommentSection();
        this.analytics = new VideoAnalytics();
    }

    // Utility Methods:

    public void ResetVideo() {
        this.comment_section.ResetCommentSection();
        this.analytics.ResetAnalytics();
    }

    public void addComment(int comment_id) {
        this.comment_section.addComment(comment_id);
    }

    public void removeComment(int comment_id) {
        this.comment_section.removeComment(comment_id);
    }

    public void addView() {
        this.analytics.addView();
    }

    public void addLike() {
        this.analytics.addLike();
    }

    public void addLikeComment(int comment_id) {
        this.comment_section.addLikeComment(comment_id);
    }
}