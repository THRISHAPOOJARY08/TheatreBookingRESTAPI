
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

    const text = await response.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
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
    return /^\p{L}[\p{L}\s.'-]*$/u.test(name.trim());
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
            <td colspan="8" class="text-center py-4">Loading bookings...</td>
        </tr>
    `;

    try {
        const result = await apiRequest(API);
        bookings = Array.isArray(result) ? result : [];

        displayBookings(bookings);
        updateStatistics(bookings);
    } catch (error) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-danger py-4">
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
        (total, booking) => total + Number(booking.seatsBooked || 0), 0
    );

    document.getElementById("totalSeats").textContent = seats;
}

function displayBookings(data) {
    if (!data.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="empty-state">
                        <strong>No bookings found</strong>
                        Create your first theatre booking using the form above.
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

function formatAmount(amount) {
    if (amount === null || amount === undefined) {
        return "—";
    }

    const number = Number(amount);

    return Number.isFinite(number)
        ? "₹" + number.toFixed(2)
        : escapeHTML(amount);
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    const customerName = customerNameInput.value.trim();
    const movieName = movieNameInput.value.trim();
    const showDate = showDateInput.value;
    const showTime = getSelectedTime();
    const seatsBooked = Number(seatsBookedInput.value);

    if (!validateCustomerName(customerName)) {
        showMessage(
            "Customer name must contain letters only. Numbers are not allowed.",
            "danger"
        );
        customerNameInput.focus();
        return;
    }

    if (!movieName) {
        showMessage("Movie name is required.", "danger");
        return;
    }

    if (!showDate || showDate < getToday()) {
        showMessage("Past show dates are not allowed.", "danger");
        showDateInput.focus();
        return;
    }

    if (!showTimeInput.value) {
        showMessage("Please select a show time.", "danger");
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

    const booking = {
        customerName,
        movieName,
        showDate,
        showTime,
        seatsBooked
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
        submitButton.textContent = "Save Booking";
    }
});

async function editBooking(id) {
    try {
        const booking = await apiRequest(`${API}/${encodeURIComponent(id)}`);

        bookingIDInput.value = booking.bookingID;
        customerNameInput.value = booking.customerName;
        movieNameInput.value = booking.movieName;
        showDateInput.value = booking.showDate;
        showTimeInput.value = booking.showTime;
        seatsBookedInput.value = booking.seatsBooked;

        if (!showTimeInput.value) {
            showTimeInput.value = "CUSTOM";
            customTimeContainer.hidden = false;
            customTimeInput.required = true;
            customTimeInput.value = booking.showTime;
        } else {
            customTimeContainer.hidden = true;
            customTimeInput.required = false;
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

cancelEditButton.addEventListener("click", resetForm);

document.getElementById("clearButton").addEventListener("click", () => {
    window.setTimeout(resetForm, 0);
});

document.getElementById("refreshButton").addEventListener("click", loadBookings);

loadBookings();
