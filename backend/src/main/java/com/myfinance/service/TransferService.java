package com.myfinance.service;

import com.myfinance.dto.TransferRequest;
import com.myfinance.entity.BankAccount;
import com.myfinance.entity.Transaction;
import com.myfinance.entity.User;
import com.myfinance.repository.BankAccountRepository;
import com.myfinance.repository.TransactionRepository;
import com.myfinance.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class TransferService {

    @Autowired private BankAccountRepository bankRepo;
    @Autowired private TransactionRepository txRepo;
    @Autowired private UserRepository userRepo;

    @Transactional
    public Transaction transfer(Long userId, TransferRequest req) {
        if (req.getFromAccountId().equals(req.getToAccountId())) {
            throw new IllegalArgumentException("Cannot transfer to the same account");
        }
        if (req.getAmount() == null || req.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }

        BankAccount from = bankRepo.findById(req.getFromAccountId())
                .filter(a -> a.getUser().getId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Source account not found"));

        BankAccount to = bankRepo.findById(req.getToAccountId())
                .filter(a -> a.getUser().getId().equals(userId))
                .orElseThrow(() -> new RuntimeException("Destination account not found"));

        if (from.getBalance().compareTo(req.getAmount()) < 0) {
            throw new IllegalStateException("Insufficient balance. Available: ₹" + from.getBalance());
        }

        // Atomic balance update
        from.setBalance(from.getBalance().subtract(req.getAmount()));
        to.setBalance(to.getBalance().add(req.getAmount()));
        bankRepo.save(from);
        bankRepo.save(to);

        User user = userRepo.findById(userId).orElseThrow();
        String desc = req.getDescription() != null ? req.getDescription()
                : "Self Transfer to " + to.getBankName();

        // Debit record
        Transaction debit = new Transaction();
        debit.setUser(user);
        debit.setType(Transaction.Type.DEBIT);
        debit.setAmount(req.getAmount());
        debit.setDescription(desc);
        debit.setCategory("Self Transfer");
        debit.setPaymentMethod("Bank Transfer");
        debit.setStatus(Transaction.Status.SUCCESS);
        debit.setFromAccount(from);
        debit.setToAccount(to);
        txRepo.save(debit);

        // Credit record
        Transaction credit = new Transaction();
        credit.setUser(user);
        credit.setType(Transaction.Type.CREDIT);
        credit.setAmount(req.getAmount());
        credit.setDescription("Self Transfer from " + from.getBankName());
        credit.setCategory("Self Transfer");
        credit.setPaymentMethod("Bank Transfer");
        credit.setStatus(Transaction.Status.SUCCESS);
        credit.setFromAccount(from);
        credit.setToAccount(to);
        txRepo.save(credit);

        return debit;
    }
}
