package com.myfinance.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Map;

@Data
public class CreateOrderRequest {
    private BigDecimal amount;
    private String currency = "INR";
    private String description;
    private String category;
    private Map<String, String> notes;
}
