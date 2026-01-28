package com.expensetracker.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ExpenseRequest {
    @NotNull(message = "Kwota jest wymagana")
    @DecimalMin(value = "0.01", message = "Kwota musi być większa od 0")
    private BigDecimal amount;
    
    @Size(max = 255, message = "Opis max 255 znaków")
    private String description;
    
    @NotNull(message = "Data jest wymagana")
    private LocalDate date;
}
