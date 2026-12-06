
package com.example.theatre.service;

import com.example.theatre.dto.TheatreBookingDTO;
import java.time.LocalDate;
import java.util.List;

public interface TheatreService {

    TheatreBookingDTO addBooking(TheatreBookingDTO dto);

    List<TheatreBookingDTO> getAllBookings();

    TheatreBookingDTO getBookingById(Integer id);

    TheatreBookingDTO updateBooking(
            Integer id,
            TheatreBookingDTO dto
    );

    void cancelBooking(Integer id);

    List<TheatreBookingDTO> getBookingsByDate(LocalDate date);

    List<TheatreBookingDTO> getBookingsByMovie(String movieName);

    List<TheatreBookingDTO> getBookingsByCustomer(String customerName);
}
