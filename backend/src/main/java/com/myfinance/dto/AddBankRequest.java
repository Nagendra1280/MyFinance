package com.myfinance.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class AddBankRequest {
    private String bankName;
    private String accountNumber;
    private String ifscCode;
    private String accountHolderName;
    private BigDecimal balance;
}
