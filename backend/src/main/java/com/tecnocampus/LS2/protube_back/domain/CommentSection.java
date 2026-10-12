package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;

import java.util.LinkedList;

@Entity
public class CommentSection {
    // A comment section is a class that represents a comment section in the system.
    // It has a list of comments, which are represented by the Comment class.
    // The comment section has a unique id for the database.

    @Id
    @Getter
    private int comment_section_id;
    @Getter
    private LinkedList<Integer> comments;

    // Static atribute to keep track of the next comment section id to be assigned
    private static int nextCommentSectionId = 0;

    // Constructor Method:

    public CommentSection() {
        this.comment_section_id = nextCommentSectionId++;
        this.comments = new LinkedList<Integer>();
    }

    // Utility Methods:

    public void ResetCommentSection() {
        this.comments.clear();
    }

    public void addComment(int comment_id) {
        this.comments.add(comment_id);
    }

    public void removeComment(int comment_id) {
        this.comments.remove(comment_id);
    }

    public void addLikeComment(int comment_id) {
        // This method is a placeholder for adding a like to a comment.
        // The implementation will depend on the Comment class and how likes are handled.
    }
}
