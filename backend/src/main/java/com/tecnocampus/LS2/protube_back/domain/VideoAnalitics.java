package com.tecnocampus.LS2.protube_back.domain;

//Esta clase representa las analiticas de un video, este contiene su id, su numero de reproducciones,
// su numero de likes, su numero de dislikes, el numero de comentarios que tiene el video,
//el momento del video mas visto, y un grafico con las vistas del video desde su publicacion hasta ahora.


public class Video_Analytics {
    private int video_id;
    private int views;
    private int likes;
    private int dislikes;
    //private CommentList comment_section;
    private double most_viewed_moment;
    //private Graph views_graph;

    //Constructor Method
    public Video_Analitics (int video_id) {
        this.video_id = video_id;
        this.views = 0;
        this.likes = 0;
        this.dislikes = 0;
        //this.comment_section = new CommentList();
        this.most_viewed_moment = 0.0;
        //this.views_graph = new Graph();

    }

    //Getters and Setters Methods
    public int getVideoId() {
        return video_id;
    }

    public int getViews() {
        return views;
    }

    public int getLikes() {
        return likes;
    }


    public int getDislikes() {
        return dislikes;
    }


    public double getMostViewedMoment() {
        return most_viewed_moment;
    }

    /* Getters and Setters for the views graph 
    Public Graph getViewsGraph() {
        return views_graph;
    }*/

    /* Getters and Setters for the comment section
    Public CommentList getCommentSection() {
        return comment_section;
    }*/

    //Utility Methods
    public void updateViews() {
        //TODO: Implementar la funcion de actualizar las vistas del video, esta funcion debe ser llamada cada vez que un usuario vea el video
        this.views++; //temp
        //this.views_graph.addView();   
    }

    public void updateLikes() {
        //TODO: Implementar la funcion de actualizar los likes del video, esta funcion debe ser llamada cada vez que un usuario le de like al video
        this.likes++; //temp
    }

    public void updateDislikes() {
        //TODO: Implementar la funcion de actualizar los dislikes del video, esta funcion debe ser llamada cada vez que un usuario le de dislike al video
        this.dislikes++; //temp
    }

    public void updateMostViewedMoment(double moment) {
        //TODO: Implementar la funcion de actualizar el momento del video mas visto, esta funcion debe ser llamada cada vez que un usuario vea el video
        this.most_viewed_moment = moment; //temp
    }

    public void updateCommentSection(Comment comment) {
        //TODO: Implementar la funcion de actualizar la lista de comentarios del video, esta funcion debe ser llamada cada vez que un usuario comente el video
        //this.comment_section.addComment(comment);
    }
}
