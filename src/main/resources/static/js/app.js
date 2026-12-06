
const API = "/api/v1/theatre-bookings";

const form = document.getElementById("bookingForm");
const tableBody = document.getElementById("bookingTableBody");
const messageBox = document.getElementById("messageBox");

const bookingIDInput = document.getElementById("bookingID");
const customerNameInput = document.getElementById("customerName");
const movieNameInput = document.getElementById("movieName");
const customMovieInput = document.getElementById("customMovieName");
const customMovieContainer = document.getElementById("customMovieContainer");

const showDateInput = document.getElementById("showDate");
const showTimeInput = document.getElementById("showTime");
const customTimeInput = document.getElementById("customShowTime");
const customTimeContainer = document.getElementById("customTimeContainer");

const seatsBookedInput = document.getElementById("seatsBooked");
const ticketPriceInput = document.getElementById("ticketPrice");

const bookingSearchInput = document.getElementById("bookingSearch");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");

const predefinedMovies = [
    "Paramathma",
    "Dia",
    "24",
    "Devil",
    "Ekkadikki",
    "Remo"
];

let bookings = [];


// Today's date
function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

showDateInput.min = getToday();


// Escape HTML characters
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// Display messages
function showMessage(message, type = "success") {
    messageBox.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${escapeHTML(message)}
        </div>
    `;

    window.setTimeout(() => {
        messageBox.innerHTML = "";
    }, 4500);
}


// API request handler
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    const responseText = await response.text();

    let data = null;

    if (responseText) {
        try {
            data = JSON.parse(responseText);
        } catch {
            data = responseText;
        }
    }

    if (!response.ok) {
        const errorMessage =
            data?.message ||
            data?.error ||
            (typeof data === "string" ? data : null) ||
            `Request failed with status ${response.status}`;

        throw new Error(errorMessage);
    }

    return data;
}


// Get selected movie
function getSelectedMovie() {
    if (movieNameInput.value === "CUSTOM") {
        return customMovieInput.value.trim();
    }

    return movieNameInput.value;
}


// Custom movie handling
movieNameInput.addEventListener("change", function () {
    const isCustom = this.value === "CUSTOM";

    customMovieContainer.hidden = !isCustom;
    customMovieInput.required = isCustom;

    if (!isCustom) {
        customMovieInput.value = "";
    }
});


// Get selected show time
function getSelectedTime() {
    if (showTimeInput.value === "CUSTOM") {
        return customTimeInput.value.trim().toUpperCase();
    }

    return showTimeInput.value;
}


// Validate customer name
function validateCustomerName(name) {
    return /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim());
}


// Custom show time handling
showTimeInput.addEventListener("change", () => {
    const isCustom = showTimeInput.value === "CUSTOM";

    customTimeContainer.hidden = !isCustom;
    customTimeInput.required = isCustom;

    if (!isCustom) {
        customTimeInput.value = "";
    }
});


// Reset booking form
function resetForm() {
    form.reset();

    bookingIDInput.value = "";

    showDateInput.min = getToday();

    customTimeContainer.hidden = true;
    customTimeInput.required = false;
    customTimeInput.value = "";

    customMovieContainer.hidden = true;
    customMovieInput.required = false;
    customMovieInput.value = "";

    submitButton.textContent = "Save Booking";

    document.getElementById("formHeading").textContent =
        "Create New Booking";

    cancelEditButton.hidden = true;
}


// Load all bookings
async function loadBookings() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center py-4">
                Loading bookings...
            </td>
        </tr>
    `;

    try {
        const result = await apiRequest(API);

        bookings = Array.isArray(result) ? result : [];

        displayBookings(getFilteredBookings());
        updateStatistics(bookings);

    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" class="text-center text-danger py-4">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");
    }
}


// Update statistics
function updateStatistics(data) {
    document.getElementById("totalBookings").textContent = data.length;

    const seats = data.reduce(
        (total, booking) => total + Number(booking.seatsBooked || 0),
        0
    );

    document.getElementById("totalSeats").textContent = seats;
}


// Format currency
function formatAmount(amount) {
    if (amount === null || amount === undefined) {
        return "—";
    }

    const number = Number(amount);

    return Number.isFinite(number)
        ? "₹" + number.toFixed(2)
        : escapeHTML(amount);
}


// Search bookings
function getFilteredBookings() {
    const searchText = bookingSearchInput.value.trim().toLowerCase();

    if (!searchText) {
        return bookings;
    }

    return bookings.filter(booking => {
        const id = String(booking.bookingID ?? "").toLowerCase();
        const customer = String(booking.customerName ?? "").toLowerCase();
        const movie = String(booking.movieName ?? "").toLowerCase();

        return id.includes(searchText) ||
            customer.includes(searchText) ||
            movie.includes(searchText);
    });
}


// Display booking records
function displayBookings(data) {
    if (!data.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9">
                    <div class="empty-state">
                        <strong>No bookings found</strong>
                        Try another booking ID, customer name or movie name.
                    </div>
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = data.map(booking => `
        <tr>
            <td>#${escapeHTML(booking.bookingID)}</td>
            <td>${escapeHTML(booking.customerName)}</td>
            <td>${escapeHTML(booking.movieName)}</td>
            <td>${escapeHTML(booking.showDate)}</td>
            <td>${escapeHTML(booking.showTime)}</td>
            <td>${escapeHTML(booking.seatsBooked)}</td>
            <td>${formatAmount(booking.ticketPrice)}</td>
            <td>${formatAmount(booking.totalAmount)}</td>
            <td>
                <button class="btn btn-outline-primary"
                    data-action="edit"
                    data-id="${escapeHTML(booking.bookingID)}">
                    Edit
                </button>

                <button class="btn btn-danger"
                    data-action="delete"
                    data-id="${escapeHTML(booking.bookingID)}">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}


// Create or update booking
form.addEventListener("submit", async event => {
    event.preventDefault();

    const customerName = customerNameInput.value.trim();
    const movieName = getSelectedMovie();
    const showDate = showDateInput.value;
    const showTime = getSelectedTime();
    const seatsBooked = Number(seatsBookedInput.value);
    const ticketPrice = Number(ticketPriceInput.value);


    // Validate customer name
    if (!validateCustomerName(customerName)) {
        showMessage(
            "Customer name cannot contain numbers or special characters. Please enter a valid name.",
            "danger"
        );

        customerNameInput.focus();
        return;
    }


    // Validate movie name
    if (!movieName) {
        showMessage(
            "Please select or enter a movie name.",
            "danger"
        );

        if (movieNameInput.value === "CUSTOM") {
            customMovieInput.focus();
        } else {
            movieNameInput.focus();
        }

        return;
    }

    if (movieName.length > 100) {
        showMessage(
            "Movie name cannot exceed 100 characters.",
            "danger"
        );

        customMovieInput.focus();
        return;
    }


    // Validate show date
    if (!showDate || showDate < getToday()) {
        showMessage("Past show dates are not allowed.", "danger");
        showDateInput.focus();
        return;
    }


    // Validate show time
    if (!showTimeInput.value) {
        showMessage("Please select a show time.", "danger");
        showTimeInput.focus();
        return;
    }


    // Validate custom show time
    if (
        showTimeInput.value === "CUSTOM" &&
        !/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/.test(showTime)
    ) {
        showMessage(
            "Enter custom time in the format 02:30 PM.",
            "danger"
        );

        customTimeInput.focus();
        return;
    }


    // Validate seats
    if (!Number.isInteger(seatsBooked) || seatsBooked < 1) {
        showMessage("Please book at least one seat.", "danger");
        seatsBookedInput.focus();
        return;
    }


    // Validate ticket price
    if (![150, 200, 250, 300].includes(ticketPrice)) {
        showMessage("Please select a valid ticket price.", "danger");
        ticketPriceInput.focus();
        return;
    }


    const booking = {
        customerName,
        movieName,
        showDate,
        showTime,
        seatsBooked,
        ticketPrice
    };

    const id = bookingIDInput.value;
    const isEditing = Boolean(id);

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
        if (isEditing) {
            await apiRequest(`${API}/${encodeURIComponent(id)}`, {
                method: "PUT",
                body: JSON.stringify(booking)
            });

            showMessage("Booking updated successfully.");

        } else {
            await apiRequest(API, {
                method: "POST",
                body: JSON.stringify(booking)
            });

            showMessage("Booking created successfully.");
        }

        resetForm();
        await loadBookings();

    } catch (error) {
        showMessage(error.message, "danger");

    } finally {
        submitButton.disabled = false;

        submitButton.textContent = bookingIDInput.value
            ? "Update Booking"
            : "Save Booking";
    }
});


// Edit booking
async function editBooking(id) {
    try {
        const booking = await apiRequest(
            `${API}/${encodeURIComponent(id)}`
        );

        bookingIDInput.value = booking.bookingID;
        customerNameInput.value = booking.customerName;


        // Restore predefined or custom movie
        if (predefinedMovies.includes(booking.movieName)) {
            movieNameInput.value = booking.movieName;

            customMovieContainer.hidden = true;
            customMovieInput.required = false;
            customMovieInput.value = "";

        } else {
            movieNameInput.value = "CUSTOM";

            customMovieContainer.hidden = false;
            customMovieInput.required = true;
            customMovieInput.value = booking.movieName;
        }


        showDateInput.value = booking.showDate;
        seatsBookedInput.value = booking.seatsBooked;

        ticketPriceInput.value = booking.ticketPrice
            ? String(Number(booking.ticketPrice))
            : "";


        // Restore standard or custom show time
        const standardTimes = [
            "09:00 AM",
            "11:00 AM",
            "01:00 PM",
            "03:00 PM",
            "06:00 PM",
            "09:00 PM"
        ];

        if (standardTimes.includes(booking.showTime)) {
            showTimeInput.value = booking.showTime;

            customTimeContainer.hidden = true;
            customTimeInput.required = false;
            customTimeInput.value = "";

        } else {
            showTimeInput.value = "CUSTOM";

            customTimeContainer.hidden = false;
            customTimeInput.required = true;
            customTimeInput.value = booking.showTime;
        }


        submitButton.textContent = "Update Booking";

        document.getElementById("formHeading").textContent =
            "Update Booking";

        cancelEditButton.hidden = false;

        document.getElementById("bookingFormSection").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}


// Delete booking
async function deleteBooking(id) {
    if (!confirm("Are you sure you want to cancel this booking?")) {
        return;
    }

    try {
        await apiRequest(`${API}/${encodeURIComponent(id)}`, {
            method: "DELETE"
        });

        showMessage("Booking cancelled successfully.");

        await loadBookings();

        if (bookingIDInput.value === String(id)) {
            resetForm();
        }

    } catch (error) {
        showMessage(error.message, "danger");
    }
}


// Handle Edit and Delete buttons
tableBody.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "edit") {
        editBooking(id);
    }

    if (button.dataset.action === "delete") {
        deleteBooking(id);
    }
});


// Search bookings
bookingSearchInput.addEventListener("input", () => {
    displayBookings(getFilteredBookings());
});


// Clear search
document.getElementById("clearSearchButton").addEventListener("click", () => {
    bookingSearchInput.value = "";
    displayBookings(bookings);
});


// Cancel editing
cancelEditButton.addEventListener("click", resetForm);


// Clear form
document.getElementById("clearButton").addEventListener("click", () => {
    window.setTimeout(resetForm, 0);
});


// Refresh bookings
document.getElementById("refreshButton").addEventListener("click", loadBookings);


// Initial load
loadBookings();
