package com.tecnocampus.LS2.protube_back.domain;

import java.util.LinkedList;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Setter;
import lombok.Getter;

@Entity
public class Channel {
    // A channel is like a repository of a videos form a certain user.
    // It has a name, a description, and a list of vídeos. The videos are represented by the Video class.
    // The channel also has a list of subscribers, which are represented by the User class.
    // The channel has a unique id for the database.

    @Id
    @Getter
    private int channel_id;
    @Getter
    @Setter
    private String channel_name;
    @Getter
    @Setter
    private String channel_description;
    @Getter
    @Setter
    private LinkedList<Integer> videos;
    @Getter
    @Setter
    private LinkedList<Integer> subscribers;

    // Statick atribute to keep track of the next channel id to be assigned
    private static int nextChannelId = 0;

    // Constructor Method:

    public Channel() {
        this.channel_id = nextChannelId++;
        this.channel_name = "Lorem ipsum";
        this.channel_description = "Lorem ipsum";
        this.videos = new LinkedList<Integer>();
        this.subscribers = new LinkedList<Integer>();
    }

    public Channel(String channel_name) {
        this.channel_id = nextChannelId++;
        this.channel_name = channel_name;
        this.channel_description = "Lorem ipsum";
        this.videos = new LinkedList<Integer>();
        this.subscribers = new LinkedList<Integer>();
    }

    public Channel(String channel_name, String channel_description) {
        this.channel_id = nextChannelId++;
        this.channel_name = channel_name;
        this.channel_description = channel_description;
        this.videos = new LinkedList<Integer>();
        this.subscribers = new LinkedList<Integer>();
    }

    // Utility Methods:

    public void ResetChannel() {
        this.videos.clear();
        this.subscribers.clear();
    }

    public void addVideo(int video_uploaded_id) {
        this.videos.add(video_uploaded_id);
    }

    public void removeVideo(int video_removed_id) {
        this.videos.remove(Integer.valueOf(video_removed_id));
    }

    public void addSubscriber(int user_id) {
        this.subscribers.add(user_id);
    }

    public void removeSubscriber(int user_id) {
        this.subscribers.remove(Integer.valueOf(user_id));
    }
}
