package com.tecnocampus.LS2.protube_back.services.outputDTO;

import java.util.LinkedList;

public record ChannelInformation (
        String channel_id,
        String channel_name,
        String channel_description,
        int total_videos,
        int total_subscribers,
        LinkedList<Integer> video_ids,
        LinkedList<Integer> subscriber_ids
){}
