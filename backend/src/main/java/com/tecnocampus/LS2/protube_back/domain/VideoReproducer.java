package com.tecnocampus.LS2.protube_back.domain;

import lombok.Setter;
import lombok.Getter;

public class VideoReproducer {
    // A video reproducer is a class that represents the reproduction of a video in the system.
    // It has a video, a reproduction time, reproduction volume, reproduction speed.
    // It has a rerpoduction state, which can be playing or paused.

    @Getter
    private Video video;
    @Getter
    @Setter
    private float reproduction_time;
    @Getter
    @Setter
    private float reproduction_volume;
    @Getter
    @Setter
    private float reproduction_speed;
    @Getter
    @Setter
    private boolean is_playing;

    // Constructor Method:

    public VideoReproducer() {
        this.video = null;
        this.reproduction_time = 0;
        this.reproduction_volume = 1;
        this.reproduction_speed = 1;
        this.is_playing = false;
    }

    // Utility Methods:

    public void setVideo(Video video) {
        this.video = video;
        this.reproduction_time = 0;
        this.is_playing = false;
    }

    public boolean hasVideo() {
        return this.video != null;
    }

    public void play() {
        this.is_playing = true;
    }

    public void pause() {
        this.is_playing = false;
    }

    public boolean isPlaying() {
        return this.is_playing;
    }

    public boolean isVideoFinished() {
        return this.video != null && this.reproduction_time >= this.video.getDuration();
    }
}
