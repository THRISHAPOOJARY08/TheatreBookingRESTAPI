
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
import java.util.Set;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    private final TheatreRepository repository;
    private final BookingIdLockRepository lockRepository;

    // Ticket prices allowed in the frontend dropdown.
    private static final Set<BigDecimal> ALLOWED_TICKET_PRICES =
            Set.of(
                    new BigDecimal("150.00"),
                    new BigDecimal("200.00"),
                    new BigDecimal("250.00"),
                    new BigDecimal("300.00")
            );

    public TheatreServiceImpl(
            TheatreRepository repository,
            BookingIdLockRepository lockRepository) {

        this.repository = repository;
        this.lockRepository = lockRepository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {

        // Lock ID allocation to prevent duplicate IDs
        // during simultaneous bookings.
        lockRepository.findByIdForUpdate(1)
                .orElseThrow(() ->
                        new IllegalStateException(
                                "Booking ID lock is not initialized"));

        validateTicketPrice(dto.getTicketPrice());

        TheatreBooking booking = new TheatreBooking();

        // Automatically assign the smallest available ID.
        booking.setBookingID(generateNextBookingID());

        copyFields(dto, booking);

        // Calculate total using the selected ticket price.
        booking.setTotalAmount(
                calculateTotal(
                        booking.getTicketPrice(),
                        booking.getSeatsBooked()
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

        validateTicketPrice(dto.getTicketPrice());

        TheatreBooking existing = findBooking(id);

        copyFields(dto, existing);

        // Recalculate total when ticket price or seat count changes.
        existing.setTotalAmount(
                calculateTotal(
                        existing.getTicketPrice(),
                        existing.getSeatsBooked()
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

        // Store the selected ticket price.
        booking.setTicketPrice(dto.getTicketPrice());
    }

    private void validateTicketPrice(BigDecimal ticketPrice) {

        if (ticketPrice == null ||
                ALLOWED_TICKET_PRICES.stream()
                        .noneMatch(price ->
                                price.compareTo(ticketPrice) == 0)) {

            throw new IllegalArgumentException(
                    "Invalid ticket price. Select ₹150, ₹200, ₹250 or ₹300."
            );
        }
    }

    private BigDecimal calculateTotal(
            BigDecimal ticketPrice,
            Integer seatsBooked) {

        return ticketPrice.multiply(
                BigDecimal.valueOf(seatsBooked)
        );
    }

    private TheatreBookingDTO toDTO(TheatreBooking booking) {

        TheatreBookingDTO dto = new TheatreBookingDTO();

        dto.setBookingID(booking.getBookingID());
        dto.setCustomerName(booking.getCustomerName());
        dto.setMovieName(booking.getMovieName());
        dto.setShowDate(booking.getShowDate());
        dto.setShowTime(booking.getShowTime());
        dto.setSeatsBooked(booking.getSeatsBooked());

        dto.setTicketPrice(booking.getTicketPrice());
        dto.setTotalAmount(booking.getTotalAmount());

        return dto;
    }
}
