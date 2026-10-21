package com.tecnocampus.LS2.protube_back.services;

import com.tecnocampus.LS2.protube_back.services.outputDTO.VideosInformation;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VideoService {

    public List<String> getVideos() {
        return List.of();
    }

    public VideosInformation getVideoStatistics(int user_id, int video_id) {
        return null;
    }

    public List<VideosInformation> searchVideos(String query) {
        return List.of();
    }
}