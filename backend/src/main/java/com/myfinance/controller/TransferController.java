package com.myfinance.controller;

import com.myfinance.dto.TransferRequest;
import com.myfinance.security.AuthenticatedUser;
import com.myfinance.service.TransferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin
public class TransferController {

    @Autowired private TransferService transferService;

    @PostMapping("/transfer")
    public ResponseEntity<?> transfer(@AuthenticationPrincipal AuthenticatedUser user,
                                      @RequestBody TransferRequest req) {
        try {
            var tx = transferService.transfer(user.userId(), req);
            return ResponseEntity.ok(Map.of(
                "message", "Transfer successful",
                "transactionId", tx.getId(),
                "amount", tx.getAmount(),
                "status", tx.getStatus()
            ));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
