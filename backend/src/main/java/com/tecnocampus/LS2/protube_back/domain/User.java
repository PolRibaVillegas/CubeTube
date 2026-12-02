package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Table;
import jakarta.persistence.*;
import lombok.Setter;
import lombok.Getter;

import java.util.Objects;

@Entity
@Table(name = "users")
public class User {
    // User is a class that represents a user in the system.
    // It a username, a password, and an email.
    // The user can have a channel, which is represented by the Channel class.
    // The user has a unique id for the database.

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Getter
    private int user_id;
    @Getter
    @OneToOne(cascade = CascadeType.ALL, optional = false)
    @JoinColumn(name = "channel_channel_id", nullable = false)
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

    // Constructor Method:

    public User() {
        this.username = "Lorem ipsum";
        this.password = "Lorem ipsum";
        this.email = "Lorem ipsum";
        this.importedUser = false;

        ensureChannel();
    }

    public User(String username, String password, String enmail) {
        this.username = username;
        this.password = password;
        this.email = enmail;
        this.importedUser = false;

        ensureChannel();
    }

    public User(String username, boolean importedUser) {
        this.username = username;
        this.password = null;
        this.email = null;
        this.importedUser = importedUser;

        ensureChannel();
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
        this.channel = Objects.requireNonNull(channel);
    }

    public void ensureChannel() {
        if (channel == null) {
            channel = new Channel(username + "'s channel");
        }
    }
}
