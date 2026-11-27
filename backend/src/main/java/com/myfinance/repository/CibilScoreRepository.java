package com.myfinance.repository;

import com.myfinance.entity.CibilScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CibilScoreRepository extends JpaRepository<CibilScore, Long> {
    Optional<CibilScore> findByUserId(Long userId);
}
