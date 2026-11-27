package com.myfinance.repository;

import com.myfinance.entity.BankAccount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {
    List<BankAccount> findByUserIdOrderByIsPrimaryDescCreatedAtAsc(Long userId);
    long countByUserId(Long userId);
}
