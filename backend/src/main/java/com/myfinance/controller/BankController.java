package com.myfinance.controller;

import com.myfinance.dto.AddBankRequest;
import com.myfinance.entity.BankAccount;
import com.myfinance.security.AuthenticatedUser;
import com.myfinance.service.BankAccountService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin
public class BankController {

    @Autowired private BankAccountService bankService;

    @PostMapping("/add-bank")
    public ResponseEntity<?> addBank(@AuthenticationPrincipal AuthenticatedUser user,
                                     @RequestBody AddBankRequest req) {
        try {
            BankAccount account = bankService.addBankAccount(user.userId(), req);
            return ResponseEntity.status(201).body(buildAccountMap(account));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/get-banks")
    public ResponseEntity<?> getBanks(@AuthenticationPrincipal AuthenticatedUser user) {
        try {
            List<BankAccount> accounts = bankService.getBankAccounts(user.userId());
            List<Map<String, Object>> result = accounts.stream().map(this::buildAccountMap).toList();
            return ResponseEntity.ok(Map.of(
                "accounts", result,
                "totalBalance", bankService.getTotalBalance(user.userId())
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    private Map<String, Object> buildAccountMap(BankAccount a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("bankName", a.getBankName());
        m.put("accountNumberLast4", a.getAccountNumberLast4());
        m.put("ifscCode", a.getIfscCode());
        m.put("accountHolderName", a.getAccountHolderName());
        m.put("balance", a.getBalance());
        m.put("isPrimary", a.getIsPrimary());
        m.put("createdAt", a.getCreatedAt());
        return m;
    }
}
