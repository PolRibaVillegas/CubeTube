package com.tecnocampus.LS2.protube_back.domain;

import lombok.Setter;
import lombok.Getter;

import java.util.Date;
import java.util.LinkedList;

public class VideoAnalytics {
    // A video analytics is a class that represents the analytics of a video in the system.
    // It has a number of views (with the day of the view), number of comments and a number of likes.
    // The video analytics has a unique id for the database.

    @Getter
    private int video_analytics_id;
    @Getter
    LinkedList<Date> views;// The number of views is a list of dates, each date represents a view of the video.
    @Getter
    private int likes;
    @Getter
    private int comments;

    // Static atribute to keep track of the next video analytics id to be assigned
    private static int nextVideoAnalyticsId = 0;

    // Constructor Method:

    public VideoAnalytics() {
        this.video_analytics_id = nextVideoAnalyticsId++;
        this.views = new LinkedList<Date>();
        this.likes = 0;
        this.comments = 0;
    }

    // Utility Methods:

    public void ResetAnalytics() {
        this.views.clear();
        this.likes = 0;
        this.comments = 0;
    }

    public void addView() {
        this.views.add(new Date());
    }

    public void addLike() {
        this.likes++;
    }

    public void addComment() {
        this.comments++;
    }

    public void removeComment() {
        if (this.comments > 0) {
            this.comments--;
        }
    }

    public void removeLike() {
        if (this.likes > 0) {
            this.likes--;
        }
    }
}
