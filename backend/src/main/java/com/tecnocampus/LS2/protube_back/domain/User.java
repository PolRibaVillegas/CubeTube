package com.tecnocampus.LS2.protube_back.domain;

public class User {
    // User is a class that represents a user in the system.
    // It has an id for the database, a username, a password, and an email.
    // Also there will be a class that represents a channel, and the user will have a channel.

    private int id;
    private String username;
    private String password;
    private String enmail;

    // private Channel channel;

    // Constructor Method:
    public User(String username, String password, String enmail) {
        this.id = 0; //userDB.getNextId();
        this.username = username;
        this.password = password;
        this.enmail = enmail;

        // String channelName = username + "'s channel";
        // channel = new Channel(username, channelName);
    }

    // Getters and Settersº Methods:

    public int getId() {
        return id;
    }

    public String getUsername() {
        return username;
    }

    public String getPassword() {
        return password;
    }

    public String getEnmail() {
        return enmail;
    }

    // public Channel getChannel() {
    //     return channel;
    // }

    public void setUsername(String username) {
        this.username = username;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public void setEnmail(String enmail) {
        this.enmail = enmail;
    }

    // Utility Methods:
    public void ResetChan() {
        // TODO
    }

    public void AddNewVideo(/*Video video*/) {
        // TODO
    }

    public void DeleteVideo(/*Int id*/) {
        // TODO
    }
}
