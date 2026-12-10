package com.tecnocampus.LS2.protube_back.services.outputDTO;

import java.util.List;

public record RandomVideosInformation(List<VideosInformation> videos, boolean has_more) {
}
