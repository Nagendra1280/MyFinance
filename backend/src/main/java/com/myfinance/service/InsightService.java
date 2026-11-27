package com.myfinance.service;

import com.myfinance.entity.CibilScore;
import com.myfinance.entity.Transaction;
import com.myfinance.entity.User;
import com.myfinance.repository.BankAccountRepository;
import com.myfinance.repository.CibilScoreRepository;
import com.myfinance.repository.TransactionRepository;
import com.myfinance.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
public class InsightService {

    @Autowired private CibilScoreRepository cibilRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private BankAccountRepository bankRepo;
    @Autowired private TransactionRepository txRepo;

    // ─── CIBIL Score ──────────────────────────────────────────────────────
    public Map<String, Object> getCibilScore(Long userId) {
        CibilScore cibil = cibilRepo.findByUserId(userId).orElseGet(() -> {
            User user = userRepo.findById(userId).orElseThrow();
            int score = 600 + new Random().nextInt(251); // 600-850
            CibilScore newScore = new CibilScore();
            newScore.setUser(user);
            newScore.setScore(score);
            return cibilRepo.save(newScore);
        });

        int score = cibil.getScore();
        String rating, color, description;
        if (score >= 750) {
            rating = "Excellent"; color = "#10B981";
            description = "You have an excellent credit score. Eligible for premium loan offers.";
        } else if (score >= 700) {
            rating = "Good"; color = "#3B82F6";
            description = "Good credit score. Most loan applications will be approved.";
        } else if (score >= 650) {
            rating = "Fair"; color = "#F59E0B";
            description = "Fair credit score. Lenders may ask for higher interest rates.";
        } else {
            rating = "Poor"; color = "#EF4444";
            description = "Poor credit score. Work on improving your credit history.";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("score", score);
        result.put("rating", rating);
        result.put("color", color);
        result.put("description", description);
        result.put("lastUpdated", cibil.getUpdatedAt());
        return result;
    }

    // ─── AI Loan Insight ──────────────────────────────────────────────────
    public Map<String, Object> getAiLoanInsight(Long userId) {
        // Get CIBIL
        int cibilScore = cibilRepo.findByUserId(userId)
                .map(CibilScore::getScore).orElse(650);

        // Total bank balance
        BigDecimal totalBalance = bankRepo.findByUserIdOrderByIsPrimaryDescCreatedAtAsc(userId)
                .stream().map(a -> a.getBalance()).reduce(BigDecimal.ZERO, BigDecimal::add);

        // 6-month transaction stats (using repo with limit workaround)
        LocalDateTime sixMonthsAgo = LocalDateTime.now().minusMonths(6);
        BigDecimal totalCredits = BigDecimal.ZERO;
        BigDecimal totalDebits = BigDecimal.ZERO;

        // Simple approach: fetch all and filter (for demo; in production use DB query)
        var page = txRepo.findFiltered(userId, null, null, sixMonthsAgo, null, PageRequest.of(0, 1000));
        for (Transaction t : page.getContent()) {
            if (t.getType() == Transaction.Type.CREDIT) totalCredits = totalCredits.add(t.getAmount());
            else totalDebits = totalDebits.add(t.getAmount());
        }
        double avgMonthlyIncome  = totalCredits.doubleValue() / 6.0;
        double avgMonthlyExpense = totalDebits.doubleValue() / 6.0;

        // Loan eligibility calculation
        double cibilFactor = (cibilScore - 300.0) / 600.0;
        int baseMultiplier = cibilScore >= 750 ? 36 : cibilScore >= 700 ? 24 : cibilScore >= 650 ? 18 : 12;
        long loanEligibility = Math.round(
                (avgMonthlyIncome * baseMultiplier * cibilFactor + totalBalance.doubleValue() * 2) / 1000
        ) * 1000L;

        int riskPercentage = (int) Math.round(((900.0 - cibilScore) / 600.0) * 80);
        long emiAmount = Math.round((avgMonthlyIncome * 0.4) / 100) * 100L;

        String recommendation;
        if (cibilScore >= 750 && totalBalance.compareTo(BigDecimal.valueOf(100000)) > 0) {
            recommendation = "🎯 Excellent profile! You qualify for home loans up to ₹50L at 8-10% interest.";
        } else if (cibilScore >= 700) {
            recommendation = "✅ Good profile. You qualify for personal & car loans. Maintain bill payments to improve score.";
        } else if (cibilScore >= 650) {
            recommendation = "⚠️ Fair profile. Pay EMIs on time and reduce credit card usage to improve score by 50+ points.";
        } else {
            recommendation = "❌ Consider secured loans (against FD/gold). Focus on repaying existing debts.";
        }

        List<Map<String, Object>> loanTypes = List.of(
            Map.of("type", "Personal Loan",
                   "rate",  cibilScore >= 750 ? "10.5%" : "14%",
                   "maxAmount", Math.round(loanEligibility * 0.3)),
            Map.of("type", "Home Loan",
                   "rate",  cibilScore >= 750 ? "8.5%" : "9.5%",
                   "maxAmount", loanEligibility * 2),
            Map.of("type", "Car Loan",
                   "rate",  cibilScore >= 700 ? "9%" : "11%",
                   "maxAmount", Math.round(loanEligibility * 0.5))
        );

        Map<String, Object> result = new HashMap<>();
        result.put("cibilScore", cibilScore);
        result.put("totalBalance", totalBalance);
        result.put("avgMonthlyIncome", avgMonthlyIncome);
        result.put("avgMonthlyExpense", avgMonthlyExpense);
        result.put("loanEligibility", loanEligibility);
        result.put("suggestedEMI", emiAmount);
        result.put("riskPercentage", riskPercentage);
        result.put("recommendation", recommendation);
        result.put("loanTypes", loanTypes);
        return result;
    }
}
