package com.expensetracker.controller;

import com.expensetracker.dto.ExpenseRequest;
import com.expensetracker.dto.ExpenseResponse;
import com.expensetracker.entity.Expense;
import com.expensetracker.entity.User;
import com.expensetracker.repository.ExpenseRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {
    
    private final ExpenseRepository expenseRepository;
    
    @GetMapping
    public List<ExpenseResponse> getAll(@AuthenticationPrincipal User user) {
        return expenseRepository.findByUserOrderByDateDesc(user)
                .stream().map(this::toResponse).toList();
    }
    
    @PostMapping
    public ExpenseResponse create(@Valid @RequestBody ExpenseRequest request, 
                                  @AuthenticationPrincipal User user) {
        Expense expense = new Expense();
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setDate(request.getDate());
        expense.setUser(user);
        
        return toResponse(expenseRepository.save(expense));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, 
                                    @Valid @RequestBody ExpenseRequest request,
                                    @AuthenticationPrincipal User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user).orElse(null);
        if (expense == null) {
            return ResponseEntity.notFound().build();
        }
        
        expense.setAmount(request.getAmount());
        expense.setDescription(request.getDescription());
        expense.setDate(request.getDate());
        
        return ResponseEntity.ok(toResponse(expenseRepository.save(expense)));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, @AuthenticationPrincipal User user) {
        Expense expense = expenseRepository.findByIdAndUser(id, user).orElse(null);
        if (expense == null) {
            return ResponseEntity.notFound().build();
        }
        
        expenseRepository.delete(expense);
        return ResponseEntity.ok().build();
    }
    
    private ExpenseResponse toResponse(Expense e) {
        ExpenseResponse r = new ExpenseResponse();
        r.setId(e.getId());
        r.setAmount(e.getAmount());
        r.setDescription(e.getDescription());
        r.setDate(e.getDate());
        return r;
    }
}
