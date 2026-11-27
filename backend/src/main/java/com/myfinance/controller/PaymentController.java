package com.myfinance.controller;

import com.myfinance.dto.CreateOrderRequest;
import com.myfinance.dto.QrPaymentRequest;
import com.myfinance.dto.VerifyPaymentRequest;
import com.myfinance.security.AuthenticatedUser;
import com.myfinance.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@CrossOrigin
public class PaymentController {

    @Autowired private PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<?> createOrder(@AuthenticationPrincipal AuthenticatedUser user,
                                         @RequestBody CreateOrderRequest req) {
        try {
            return ResponseEntity.ok(paymentService.createOrder(user.userId(), req));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/verify-payment")
    public ResponseEntity<?> verifyPayment(@AuthenticationPrincipal AuthenticatedUser user,
                                           @RequestBody VerifyPaymentRequest req) {
        try {
            var tx = paymentService.verifyPayment(user.userId(), req);
            return ResponseEntity.ok(Map.of(
                "message", "Payment verified and recorded",
                "transactionId", tx.getId(),
                "status", tx.getStatus()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(400).body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/qr-data")
    public ResponseEntity<?> getQrData(@AuthenticationPrincipal AuthenticatedUser user) {
        try {
            return ResponseEntity.ok(paymentService.getQrData(user.userId()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/qr-payment")
    public ResponseEntity<?> simulateQrPayment(@AuthenticationPrincipal AuthenticatedUser user,
                                               @RequestBody QrPaymentRequest req) {
        try {
            var tx = paymentService.simulateQrPayment(user.userId(), req);
            return ResponseEntity.ok(Map.of(
                "message", "Payment received",
                "transactionId", tx.getId(),
                "amount", tx.getAmount()
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
