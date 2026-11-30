
package com.example.theatre.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
public class TheatreBookingDTO {

    private Integer bookingID;

    @NotBlank(message = "Customer name is required")
    @Size(max = 100, message = "Customer name must not exceed 100 characters")
    private String customerName;

    @NotBlank(message = "Movie name is required")
    @Size(max = 100, message = "Movie name must not exceed 100 characters")
    private String movieName;

    @NotNull(message = "Show date is required")
    @FutureOrPresent(message = "Past show dates are not allowed")
    private LocalDate showDate;

    @NotBlank(message = "Show time is required")
    @Pattern(
        regexp = "^(0?[1-9]|1[0-2]):[0-5][0-9]\\s?(AM|PM)$",
        message = "Show time must be like 02:30 PM"
    )
    private String showTime;

    @NotNull(message = "Number of seats is required")
    @Min(value = 1, message = "Seats booked must be at least 1")
    private Integer seatsBooked;

    // Calculated by the service, not accepted as a trusted client value
    private BigDecimal totalAmount;
}
