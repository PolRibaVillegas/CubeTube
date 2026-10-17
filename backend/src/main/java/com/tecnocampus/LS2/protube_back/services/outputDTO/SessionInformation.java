package com.tecnocampus.LS2.protube_back.services.outputDTO;

import java.time.LocalDate;

public record SessionInformation(
        String session_token,
        int user_id,
        LocalDate expiration_date
) {}
