package com.myfinance.controller;

import com.myfinance.security.AuthenticatedUser;
import com.myfinance.service.InsightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin
public class InsightController {

    @Autowired private InsightService insightService;

    @GetMapping("/cibil-score")
    public ResponseEntity<?> getCibilScore(@AuthenticationPrincipal AuthenticatedUser user) {
        try {
            return ResponseEntity.ok(insightService.getCibilScore(user.userId()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/ai-loan-insight")
    public ResponseEntity<?> getAiLoanInsight(@AuthenticationPrincipal AuthenticatedUser user) {
        try {
            return ResponseEntity.ok(insightService.getAiLoanInsight(user.userId()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }
}
