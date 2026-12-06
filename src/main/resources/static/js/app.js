
const API = "/api/v1/theatre-bookings";

const form = document.getElementById("bookingForm");
const tableBody = document.getElementById("bookingTableBody");
const messageBox = document.getElementById("messageBox");

const bookingIDInput = document.getElementById("bookingID");
const customerNameInput = document.getElementById("customerName");
const movieNameInput = document.getElementById("movieName");
const showDateInput = document.getElementById("showDate");
const showTimeInput = document.getElementById("showTime");
const customTimeInput = document.getElementById("customShowTime");
const customTimeContainer = document.getElementById("customTimeContainer");
const seatsBookedInput = document.getElementById("seatsBooked");
const ticketPriceInput = document.getElementById("ticketPrice");

const bookingSearchInput = document.getElementById("bookingSearch");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");

let bookings = [];

function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

showDateInput.min = getToday();

// Allow only English letters and spaces in customer names.
// This also removes invalid characters pasted into the field.
customerNameInput.addEventListener("input", function () {
    const original = this.value;
    const cursor = this.selectionStart ?? original.length;

    const cleaned = original
        .replace(/[^A-Za-z ]/g, "")
        .replace(/ {2,}/g, " ");

    if (cleaned !== original) {
        const removedBeforeCursor =
            original.slice(0, cursor).replace(/[A-Za-z ]/g, "").length;

        this.value = cleaned;

        const newPosition = Math.max(0, cursor - removedBeforeCursor);
        this.setSelectionRange(newPosition, newPosition);
    }
});

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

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

function getSelectedTime() {
    if (showTimeInput.value === "CUSTOM") {
        return customTimeInput.value.trim().toUpperCase();
    }

    return showTimeInput.value;
}

function validateCustomerName(name) {
    return /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(name.trim());
}

showTimeInput.addEventListener("change", () => {
    const isCustom = showTimeInput.value === "CUSTOM";

    customTimeContainer.hidden = !isCustom;
    customTimeInput.required = isCustom;

    if (!isCustom) {
        customTimeInput.value = "";
    }
});

function resetForm() {
    form.reset();
    bookingIDInput.value = "";

    showDateInput.min = getToday();

    customTimeContainer.hidden = true;
    customTimeInput.required = false;

    submitButton.textContent = "Save Booking";
    document.getElementById("formHeading").textContent = "Create New Booking";

    cancelEditButton.hidden = true;
}

async function loadBookings() {
    tableBody.innerHTML = `
        <tr>
            <td colspan="9" class="text-center py-4">Loading bookings...</td>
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

function updateStatistics(data) {
    document.getElementById("totalBookings").textContent = data.length;

    const seats = data.reduce(
        (total, booking) => total + Number(booking.seatsBooked || 0),
        0
    );

    document.getElementById("totalSeats").textContent = seats;
}

function formatAmount(amount) {
    if (amount === null || amount === undefined) {
        return "—";
    }

    const number = Number(amount);

    return Number.isFinite(number)
        ? "₹" + number.toFixed(2)
        : escapeHTML(amount);
}

// Search by booking ID, customer name or movie name.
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

// Create or update booking.
form.addEventListener("submit", async event => {
    event.preventDefault();

    const customerName = customerNameInput.value.trim();
    const movieName = movieNameInput.value;
    const showDate = showDateInput.value;
    const showTime = getSelectedTime();
    const seatsBooked = Number(seatsBookedInput.value);
    const ticketPrice = Number(ticketPriceInput.value);

    if (!validateCustomerName(customerName)) {
        showMessage(
            "Customer name must contain English letters and spaces only.",
            "danger"
        );
        customerNameInput.focus();
        return;
    }

    if (!movieName) {
        showMessage("Please select a movie.", "danger");
        movieNameInput.focus();
        return;
    }

    if (!showDate || showDate < getToday()) {
        showMessage("Past show dates are not allowed.", "danger");
        showDateInput.focus();
        return;
    }

    if (!showTimeInput.value) {
        showMessage("Please select a show time.", "danger");
        showTimeInput.focus();
        return;
    }

    if (showTimeInput.value === "CUSTOM" &&
        !/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/.test(showTime)) {

        showMessage("Enter custom time in the format 02:30 PM.", "danger");
        customTimeInput.focus();
        return;
    }

    if (!Number.isInteger(seatsBooked) || seatsBooked < 1) {
        showMessage("Please book at least one seat.", "danger");
        seatsBookedInput.focus();
        return;
    }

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

// Load a booking into the form for editing.
async function editBooking(id) {
    try {
        const booking = await apiRequest(`${API}/${encodeURIComponent(id)}`);

        bookingIDInput.value = booking.bookingID;
        customerNameInput.value = booking.customerName;
        movieNameInput.value = booking.movieName;
        showDateInput.value = booking.showDate;
        seatsBookedInput.value = booking.seatsBooked;

        // Older records may not contain ticketPrice.
        ticketPriceInput.value = booking.ticketPrice
            ? String(Number(booking.ticketPrice))
            : "";

        const standardTimes = [
            "09:00 AM", "11:00 AM", "01:00 PM",
            "03:00 PM", "06:00 PM", "09:00 PM"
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
        document.getElementById("formHeading").textContent = "Update Booking";
        cancelEditButton.hidden = false;

        document.getElementById("bookingFormSection").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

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

// Handle Edit and Delete buttons.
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

// Search updates the displayed records immediately.
bookingSearchInput.addEventListener("input", () => {
    displayBookings(getFilteredBookings());
});

document.getElementById("clearSearchButton").addEventListener("click", () => {
    bookingSearchInput.value = "";
    displayBookings(bookings);
});

cancelEditButton.addEventListener("click", resetForm);

document.getElementById("clearButton").addEventListener("click", () => {
    window.setTimeout(resetForm, 0);
});

document.getElementById("refreshButton").addEventListener("click", loadBookings);

loadBookings();
