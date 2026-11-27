package com.myfinance.service;

import com.myfinance.entity.Transaction;
import com.myfinance.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class TransactionService {

    @Autowired private TransactionRepository txRepo;

    public Map<String, Object> getTransactions(Long userId, int page, int limit,
                                                String type, String category,
                                                String startDate, String endDate) {
        Pageable pageable = PageRequest.of(page - 1, limit);

        Transaction.Type txType = null;
        if (type != null && !type.isBlank()) {
            try { txType = Transaction.Type.valueOf(type.toUpperCase()); } catch (Exception ignored) {}
        }

        LocalDateTime start = startDate != null && !startDate.isBlank()
                ? LocalDateTime.parse(startDate + "T00:00:00") : null;
        LocalDateTime end = endDate != null && !endDate.isBlank()
                ? LocalDateTime.parse(endDate + "T23:59:59") : null;

        Page<Transaction> txPage = txRepo.findFiltered(userId, txType,
                category != null && !category.isBlank() ? category : null,
                start, end, pageable);

        BigDecimal credits = txPage.getContent().stream()
                .filter(t -> t.getType() == Transaction.Type.CREDIT)
                .map(Transaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal debits = txPage.getContent().stream()
                .filter(t -> t.getType() == Transaction.Type.DEBIT)
                .map(Transaction::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> summary = new HashMap<>();
        summary.put("credits", credits);
        summary.put("debits", debits);
        summary.put("netFlow", credits.subtract(debits));

        Map<String, Object> pagination = new HashMap<>();
        pagination.put("total", txPage.getTotalElements());
        pagination.put("page", page);
        pagination.put("limit", limit);
        pagination.put("totalPages", txPage.getTotalPages());

        Map<String, Object> result = new HashMap<>();
        result.put("transactions", txPage.getContent());
        result.put("summary", summary);
        result.put("pagination", pagination);
        return result;
    }
}
