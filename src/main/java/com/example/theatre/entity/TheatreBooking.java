package com.example.theatre.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "TheatreBookings")
@Getter
@Setter
@NoArgsConstructor
public class TheatreBooking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer bookingID;

    @Column(nullable = false, length = 100)
    private String customerName;

    @Column(nullable = false, length = 100)
    private String movieName;

    @Column(nullable = false)
    private LocalDate showDate;

    @Column(nullable = false, length = 20)
    private String showTime;

    @Column(nullable = false)
    private Integer seatsBooked;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;
}
