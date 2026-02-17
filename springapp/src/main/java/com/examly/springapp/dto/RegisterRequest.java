package com.examly.springapp.dto;

import com.examly.springapp.model.User;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {
    private String email;
    private String password;
    private String name;
    private String phoneNumber;

     private User.Role role; 
}

