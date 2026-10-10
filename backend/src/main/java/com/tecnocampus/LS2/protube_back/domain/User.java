package com.tecnocampus.LS2.protube_back.domain;

import lombok.Setter;
import lombok.Getter;

public class User {
    // User is a class that represents a user in the system.
    // It has an id for the database, a username, a password, and an email.
    // The user can have a channel, which is represented by the Channel class.
    // The user has a unique id for the database.

    @Getter
    private int user_id;
    @Getter
    private Channel channel;
    @Getter
    @Setter
    private String username;
    @Getter
    @Setter
    private String password;
    @Getter
    @Setter
    private String enmail;

    // Static atribute to keep track of the next user id to be assigned
    private static int nextUserId = 0;


    // Constructor Method:
    public User(String username, String password, String enmail) {
        this.user_id = nextUserId++;
        this.username = username;
        this.password = password;
        this.enmail = enmail;

        String channelName = username + "'s channel";
        channel = new Channel(channelName);
    }

    // Utility Methods:
    public void ResetChannel() {
        channel.ResetChannel();
    }

    public void AddNewVideo(int video_uploaded_id) {
        channel.addVideo(video_uploaded_id);
    }

    public void DeleteVideo(int video_removed_id) {
        channel.removeVideo(video_removed_id);
    }
}
