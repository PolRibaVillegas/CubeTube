package com.tecnocampus.LS2.protube_back.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
public class Session {
    // Session is a class that represents a session in the system.
    // It has a unique token, a user id, and an expiration date.
    // The token is generated automatically when the session is created.

    @Id
    @Getter
    private String token;
    @Getter
    @Setter
    private int user_id;
    @Getter
    private LocalDate expirationDate; // expiration date, will be 1 week after the session is created

    // Static variable to keep track of the next token to be assigned

    public static int tokenGenerator = 0;

    // Constructor Methods:

    public Session(){
        this.token = generateToken();
        this.user_id = -1;
        this.expirationDate = LocalDate.now().plusWeeks(1);
    }

    public Session(int user_id){
        this.token = generateToken();
        this.user_id = user_id;
        this.expirationDate = LocalDate.now().plusWeeks(1);
    }

    private String generateToken(){
        // to generate a token we will use the tokenGenerator static variable, and increment it by 1 each time we generate a new token
        // and then we will converted to hexadecimal and return it as a string
        tokenGenerator++;
        return Integer.toHexString(tokenGenerator);
    }

    // Utility Methods:

    public boolean isExpired(){
        return LocalDate.now().isAfter(expirationDate);
    }

    public void refreshExpirationDate(){
        this.expirationDate = LocalDate.now().plusWeeks(1);
    }
}
