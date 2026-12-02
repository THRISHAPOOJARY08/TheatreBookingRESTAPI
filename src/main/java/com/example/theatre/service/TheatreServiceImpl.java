
package com.example.theatre.service;

import com.example.theatre.dto.TheatreBookingDTO;
import com.example.theatre.entity.TheatreBooking;
import com.example.theatre.exception.ResourceNotFoundException;
import com.example.theatre.repository.TheatreRepository;
import com.example.theatre.repository.BookingIdLockRepository;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    private final TheatreRepository repository;
    private final BookingIdLockRepository lockRepository;

    private static final BigDecimal UNIT_PRICE =
            new BigDecimal("200.00");

    public TheatreServiceImpl(
            TheatreRepository repository,
            BookingIdLockRepository lockRepository) {

        this.repository = repository;
        this.lockRepository = lockRepository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {

        // Lock ID allocation so simultaneous bookings
        // cannot receive the same ID.
        lockRepository.findByIdForUpdate(1)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Booking ID lock is not initialized"));

        TheatreBooking booking = new TheatreBooking();

        // Automatically assign the smallest available ID.
        booking.setBookingID(generateNextBookingID());

        copyFields(dto, booking);

        booking.setTotalAmount(
                UNIT_PRICE.multiply(
                        BigDecimal.valueOf(dto.getSeatsBooked())
                )
        );

        return toDTO(repository.save(booking));
    }

    private Integer generateNextBookingID() {

        List<TheatreBooking> bookings =
                repository.findAll(
                        Sort.by(Sort.Direction.ASC, "bookingID")
                );

        int nextID = 1;

        for (TheatreBooking booking : bookings) {

            int currentID = booking.getBookingID();

            if (currentID == nextID) {
                nextID++;
            } else if (currentID > nextID) {
                break;
            }
        }

        return nextID;
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() {

        return repository.findAll()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) {

        return toDTO(findBooking(id));
    }

    @Override
    public TheatreBookingDTO updateBooking(
            Integer id,
            TheatreBookingDTO dto) {

        TheatreBooking existing = findBooking(id);

        copyFields(dto, existing);

        existing.setTotalAmount(
                UNIT_PRICE.multiply(
                        BigDecimal.valueOf(dto.getSeatsBooked())
                )
        );

        return toDTO(repository.save(existing));
    }

    @Override
    public void cancelBooking(Integer id) {

        repository.delete(findBooking(id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByDate(
            LocalDate date) {

        return repository.findByShowDate(date)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByMovie(
            String movieName) {

        return repository.findByMovieNameIgnoreCase(
                movieName.trim()
        ).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getBookingsByCustomer(
            String customerName) {

        return repository.findByCustomerNameIgnoreCase(
                customerName.trim()
        ).stream().map(this::toDTO).toList();
    }

    private TheatreBooking findBooking(Integer id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Booking not found with ID: " + id
                        ));
    }

    private void copyFields(
            TheatreBookingDTO dto,
            TheatreBooking booking) {

        booking.setCustomerName(dto.getCustomerName().trim());
        booking.setMovieName(dto.getMovieName().trim());
        booking.setShowDate(dto.getShowDate());
        booking.setShowTime(
                dto.getShowTime().trim().toUpperCase()
        );
        booking.setSeatsBooked(dto.getSeatsBooked());
    }

    private TheatreBookingDTO toDTO(TheatreBooking booking) {

        TheatreBookingDTO dto = new TheatreBookingDTO();

        dto.setBookingID(booking.getBookingID());
        dto.setCustomerName(booking.getCustomerName());
        dto.setMovieName(booking.getMovieName());
        dto.setShowDate(booking.getShowDate());
        dto.setShowTime(booking.getShowTime());
        dto.setSeatsBooked(booking.getSeatsBooked());
        dto.setTotalAmount(booking.getTotalAmount());

        return dto;
    }
}
