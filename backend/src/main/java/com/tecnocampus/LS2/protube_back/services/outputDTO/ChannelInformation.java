package com.tecnocampus.LS2.protube_back.services.outputDTO;

public record ChannelInformation (
        int channel_id,
        String channel_name,
        String channel_description,
        LinkedList<Integer> videos,
        LinkedList<Integer> subscribers

){}
