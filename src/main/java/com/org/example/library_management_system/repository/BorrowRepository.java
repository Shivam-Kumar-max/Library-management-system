package com.org.example.library_management_system.repository;

import com.org.example.library_management_system.entity.BorrowRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.Optional;

public interface BorrowRepository extends JpaRepository<BorrowRecord, Long> {
    boolean existsByBook_Id(Long bookId);
    boolean existsByMember_Id(Long memberId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from BorrowRecord r where r.id = :id")
    Optional<BorrowRecord> findLockedById(@Param("id") Long id);

}
