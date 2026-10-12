package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Setter;
import lombok.Getter;

import java.util.LinkedList;

@Entity
public class Comment {
    // A comment is a class that represents a comment in the system.
    // It has a text, a number of likes, a user_id, and a father_comment_id.
    // It also has a list of user_ids that have liked
    // The comment has a unique id for the database.

    @Id
    @Getter
    private int comment_id;
    @Getter
    private int likes;
    @Getter
    private int user_id;
    @Getter
    private int father_comment_id; // if this value is -1, then this comment si a root comment (it does not have a father comment)
    @Getter
    private LinkedList<Integer> liked_by_users;

    @Getter
    @Setter
    private String text;

    // Static atribute to keep track of the next comment id to be assigned
    private static int nextCommentId = 0;

    // Constructor Method:

    public Comment() {
        this.comment_id = nextCommentId++;
        this.text = "Lorem ipsum";
        this.user_id = -1;
        this.father_comment_id = -1;

        this.liked_by_users = new LinkedList<Integer>();
        this.likes = 0;
    }

    public Comment(String text, int user_id, int father_comment_id) {
        this.comment_id = nextCommentId++;
        this.text = text;
        this.user_id = user_id;
        this.father_comment_id = father_comment_id;

        this.liked_by_users = new LinkedList<Integer>();
        this.likes = 0;
    }

    // Utility Methods:

    public void like(int user_id) {
        if (!liked_by_users.contains(user_id)) {
            liked_by_users.add(user_id);
            likes++;
            return;
        }
        liked_by_users.remove(user_id);
        likes--;
    }

    public boolean isLikedByUser(int user_id) {
        return liked_by_users.contains(user_id);
    }

    public boolean hasFaterComment(){
        return father_comment_id != -1;
    }
}
