package com.tecnocampus.LS2.protube_back.domain;

//Esta clase represnta un video ubicado en nuestra plataforma, este contiene su id, su nombre, su duracion
//Y su listado de comentarios

public class Video {
    public int video_id; //Mirar si tipo es el mejor
    public String video_name;
    public long duration;
    //public CommentList comment section;
    //public VideoAnalitics analitics;

    //Constructor Method
    public Video (String video_name, long duration) {
        this.id = 0; //videosDB.getNextId;
        this.video_name = video_name;
        this.duration = duration;
        //this.comment_section = new CommentList();
        //this.analitics = new VideoAnalitics();
    }

    //Getters and Setters Methods
    public int getId() {
        return video_id;
    }
    public String getName() {
        return video_name;
    }
    public long getDuration() {
        return duration;
    }

    public void setName(String video_name) {
        this.video_name = video_name;
    }


    //Utility Functions
    public void addComment(Comment comment) {
        //TODO: Implementar la funcion de añadir un comentario a la lista de comentarios del video
        //this.comment_section.addComment(comment);
    }

    public void removeComment(Comment comment) {
        //TODO: Implementar la funcion de eliminar un comentario de la lista de comentarios del video
        //this.comment_section.removeComment(comment);
    }

    public void updateAnalitics() {
        //TODO: Implementar la funcion de actualizar las analiticas del video
        //this.analitics.update();
    }

    public void viewAnalitics() {
        //TODO: Implementar la funcion de ver las analiticas del video
        //this.analitics.view();
    }
}