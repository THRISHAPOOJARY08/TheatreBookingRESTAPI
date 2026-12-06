
package com.example.theatre.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class TheatreBookingDTO {

    private Integer bookingID;

    @NotBlank(message = "Customer name is required")
    @Size(max = 100, message = "Customer name cannot exceed 100 characters")
    @Pattern(
        regexp = "^[\\p{L}][\\p{L}\\s.'-]*$",
        message = "Customer name must contain only letters, spaces, hyphens or apostrophes"
    )
    private String customerName;

    @NotBlank(message = "Movie name is required")
    @Size(max = 120, message = "Movie name cannot exceed 120 characters")
    private String movieName;

    @NotNull(message = "Show date is required")
    private LocalDate showDate;

    @NotBlank(message = "Show time is required")
    @Pattern(
        regexp = "^(0?[1-9]|1[0-2]):[0-5][0-9]\\s?(AM|PM)$",
        message = "Show time must be in the format 06:00 PM"
    )
    private String showTime;

    @NotNull(message = "Seats booked is required")
    @Min(value = 1, message = "At least one seat must be booked")
    private Integer seatsBooked;

    @NotNull(message = "Ticket price is required")
    private BigDecimal ticketPrice;

    private BigDecimal totalAmount;

    public TheatreBookingDTO() {
    }

    public Integer getBookingID() {
        return bookingID;
    }

    public void setBookingID(Integer bookingID) {
        this.bookingID = bookingID;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getMovieName() {
        return movieName;
    }

    public void setMovieName(String movieName) {
        this.movieName = movieName;
    }

    public LocalDate getShowDate() {
        return showDate;
    }

    public void setShowDate(LocalDate showDate) {
        this.showDate = showDate;
    }

    public String getShowTime() {
        return showTime;
    }

    public void setShowTime(String showTime) {
        this.showTime = showTime;
    }

    public Integer getSeatsBooked() {
        return seatsBooked;
    }

    public void setSeatsBooked(Integer seatsBooked) {
        this.seatsBooked = seatsBooked;
    }

    public BigDecimal getTicketPrice() {
        return ticketPrice;
    }

    public void setTicketPrice(BigDecimal ticketPrice) {
        this.ticketPrice = ticketPrice;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
}
