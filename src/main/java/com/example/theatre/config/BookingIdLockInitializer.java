
package com.example.theatre.config;

import com.example.theatre.entity.BookingIdLock;
import com.example.theatre.repository.BookingIdLockRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class BookingIdLockInitializer {

    @Bean
    public ApplicationRunner initializeBookingIdLock(
            BookingIdLockRepository repository) {

        return args -> {
            if (!repository.existsById(1)) {
                repository.saveAndFlush(new BookingIdLock(1));
            }
        };
    }
}
