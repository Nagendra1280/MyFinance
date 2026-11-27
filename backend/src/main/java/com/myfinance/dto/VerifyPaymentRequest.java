package com.myfinance.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class VerifyPaymentRequest {
    private String razorpayOrderId;
    private String razorpayPaymentId;
    private String razorpaySignature;
    private BigDecimal amount;
    private String description;
    private String category;
}
