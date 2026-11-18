package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Table;
import jakarta.persistence.*;
import lombok.Setter;
import lombok.Getter;

@Entity
@Table(name = "users")
public class User {
    // User is a class that represents a user in the system.
    // It a username, a password, and an email.
    // The user can have a channel, which is represented by the Channel class.
    // The user has a unique id for the database.

    @Id
    @Getter
    private int user_id;
    @Getter
    @OneToOne(cascade = CascadeType.ALL, optional = true)
    @JoinColumn(name = "channel_channel_id")
    private Channel channel;
    @Getter
    @Setter
    private String username;
    @Getter
    @Setter
    private String password;
    @Getter
    @Setter
    private String email;
    @Getter
    @Setter
    @Lob
    @Column(length = 10_000_000)
    private String avatarUrl;
    @Getter
    private boolean importedUser;

    // Static atribute to keep track of the next user id to be assigned
    private static int nextUserId = 0;

    // Constructor Method:

    public User() {
        this.user_id = nextUserId++;
        this.username = "Lorem ipsum";
        this.password = "Lorem ipsum";
        this.email = "Lorem ipsum";
        this.importedUser = false;

        channel = null;
    }

    public User(String username, String password, String enmail) {
        this.user_id = nextUserId++;
        this.username = username;
        this.password = password;
        this.email = enmail;
        this.importedUser = false;

        channel = null;
    }

    public User(String username, boolean importedUser) {
        this.user_id = nextUserId++;
        this.username = username;
        this.password = null;
        this.email = null;
        this.importedUser = importedUser;

        String channelName = username + "'s channel";
        channel = new Channel(channelName);
    }

    // Utility Methods:
    public void ResetChannel() {
        if (channel != null) channel.ResetChannel();
    }

    public void AddNewVideo(int video_uploaded_id) {
        if (channel != null) channel.addVideo(video_uploaded_id);
    }

    public void DeleteVideo(int video_removed_id) {
        if (channel != null) channel.removeVideo(video_removed_id);
    }

    public void setChannel(Channel channel) {
        this.channel = channel;
    }
}
