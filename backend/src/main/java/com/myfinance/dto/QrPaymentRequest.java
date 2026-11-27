package com.myfinance.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class QrPaymentRequest {
    private BigDecimal amount;
    private String senderName = "Unknown Sender";
}
