package com.myfinance.service;

import com.myfinance.dto.AddBankRequest;
import com.myfinance.entity.BankAccount;
import com.myfinance.entity.User;
import com.myfinance.repository.BankAccountRepository;
import com.myfinance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.*;

@Service
public class BankAccountService {

    @Autowired private BankAccountRepository bankRepo;
    @Autowired private UserRepository userRepo;

    @Value("${app.encryption.key}")
    private String encryptionKey;

    // ─── AES-256-CBC Encryption ───────────────────────────────────────────
    private String encrypt(String plainText) throws Exception {
        byte[] keyBytes = encryptionKey.getBytes("UTF-8");
        byte[] keyPadded = Arrays.copyOf(keyBytes, 32);
        SecretKeySpec secretKey = new SecretKeySpec(keyPadded, "AES");

        byte[] iv = new byte[16];
        new SecureRandom().nextBytes(iv);
        IvParameterSpec ivSpec = new IvParameterSpec(iv);

        Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
        cipher.init(Cipher.ENCRYPT_MODE, secretKey, ivSpec);
        byte[] encrypted = cipher.doFinal(plainText.getBytes("UTF-8"));

        return Base64.getEncoder().encodeToString(iv) + ":" + Base64.getEncoder().encodeToString(encrypted);
    }

    public BankAccount addBankAccount(Long userId, AddBankRequest req) {
        if (req.getBankName() == null || req.getAccountNumber() == null
                || req.getIfscCode() == null || req.getAccountHolderName() == null) {
            throw new IllegalArgumentException("All fields are required");
        }
        String acc = req.getAccountNumber().trim();
        if (acc.length() < 9 || acc.length() > 18) {
            throw new IllegalArgumentException("Account number must be 9-18 digits");
        }
        if (!req.getIfscCode().toUpperCase().matches("^[A-Z]{4}0[A-Z0-9]{6}$")) {
            throw new IllegalArgumentException("Invalid IFSC code format");
        }

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        boolean isPrimary = bankRepo.countByUserId(userId) == 0;

        try {
            String encrypted = encrypt(acc);
            BankAccount account = new BankAccount();
            account.setUser(user);
            account.setBankName(req.getBankName());
            account.setAccountNumberEncrypted(encrypted);
            account.setAccountNumberLast4(acc.substring(acc.length() - 4));
            account.setIfscCode(req.getIfscCode().toUpperCase());
            account.setAccountHolderName(req.getAccountHolderName());
            account.setBalance(req.getBalance() != null ? req.getBalance() : BigDecimal.ZERO);
            account.setIsPrimary(isPrimary);
            return bankRepo.save(account);
        } catch (Exception e) {
            throw new RuntimeException("Failed to encrypt account number: " + e.getMessage());
        }
    }

    public List<BankAccount> getBankAccounts(Long userId) {
        return bankRepo.findByUserIdOrderByIsPrimaryDescCreatedAtAsc(userId);
    }

    public BigDecimal getTotalBalance(Long userId) {
        return getBankAccounts(userId).stream()
                .map(BankAccount::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
