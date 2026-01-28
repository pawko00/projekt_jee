package com.expensetracker.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "Email jest wymagany")
    @Email(message = "Nieprawidłowy email")
    private String email;
    
    @NotBlank(message = "Hasło jest wymagane")
    @Size(min = 6, message = "Hasło min. 6 znaków")
    private String password;
    
    @NotBlank(message = "Imię jest wymagane")
    private String firstName;
    
    @NotBlank(message = "Nazwisko jest wymagane")
    private String lastName;
}
