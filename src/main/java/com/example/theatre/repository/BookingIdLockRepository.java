
package com.example.theatre.repository;

import com.example.theatre.entity.BookingIdLock;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BookingIdLockRepository
        extends JpaRepository<BookingIdLock, Integer> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM BookingIdLock b WHERE b.id = :id")
    Optional<BookingIdLock> findByIdForUpdate(@Param("id") Integer id);
}
