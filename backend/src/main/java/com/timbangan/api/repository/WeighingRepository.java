package com.timbangan.api.repository;

import com.timbangan.api.entity.Weighing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface WeighingRepository extends JpaRepository<Weighing, Long> {

    /** Semua penimbangan (untuk ADMIN) pada rentang [from, to). */
    @EntityGraph(attributePaths = "user")
    @Query("""
            select w from Weighing w
            where w.deletedAt is null
              and w.weighedAt >= :from and w.weighedAt < :to
            """)
    Page<Weighing> search(@Param("from") Instant from, @Param("to") Instant to, Pageable pageable);

    /** Penimbangan milik satu pengguna pada rentang [from, to). */
    @EntityGraph(attributePaths = "user")
    @Query("""
            select w from Weighing w
            where w.deletedAt is null
              and w.user.id = :userId
              and w.weighedAt >= :from and w.weighedAt < :to
            """)
    Page<Weighing> searchByUser(@Param("userId") Long userId, @Param("from") Instant from,
                                @Param("to") Instant to, Pageable pageable);

    @EntityGraph(attributePaths = "user")
    Optional<Weighing> findByIdAndDeletedAtIsNull(Long id);
}