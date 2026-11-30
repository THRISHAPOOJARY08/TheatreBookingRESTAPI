
const API = "/api/v1/theatre-bookings";

let currentBookings = [];

const form = document.getElementById("bookingForm");
const tableBody = document.getElementById("bookingTableBody");
const showDateInput = document.getElementById("showDate");
const showTimeSelect = document.getElementById("showTime");
const customTimeContainer = document.getElementById("customTimeContainer");
const customTimeInput = document.getElementById("customShowTime");

// Today's date in YYYY-MM-DD format
function getToday() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
}

// Prevent selection of past dates
showDateInput.min = getToday();

showTimeSelect.addEventListener("change", () => {
    const isCustom = showTimeSelect.value === "CUSTOM";

    customTimeContainer.style.display = isCustom ? "block" : "none";
    customTimeInput.required = isCustom;

    if (!isCustom) customTimeInput.value = "";
});

function getSelectedTime() {
    return showTimeSelect.value === "CUSTOM"
        ? customTimeInput.value.trim()
        : showTimeSelect.value;
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

function showMessage(message, type = "success") {
    document.getElementById("messageBox").innerHTML = `
        <div class="alert alert-${type} alert-dismissible fade show">
            ${escapeHTML(message)}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>`;
}

async function handleResponse(response) {
    if (response.status === 204) return null;

    const text = await response.text();
    let data = null;

    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = text;
    }

    if (!response.ok) {
        throw new Error(typeof data === "string" ? data :
            data?.message || data?.error || "Request failed");
    }

    return data;
}

function displayBookings(bookings) {
    currentBookings = Array.isArray(bookings) ? bookings : [];

    document.getElementById("totalBookings").textContent = currentBookings.length;

    document.getElementById("totalSeats").textContent =
        currentBookings.reduce((total, b) => total + Number(b.seatsBooked || 0), 0);

    if (!currentBookings.length) {
        tableBody.innerHTML = `
            <tr><td colspan="8" class="text-center py-4">No bookings found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = currentBookings.map(b => `
        <tr>
            <td>${escapeHTML(b.bookingID)}</td>
            <td>${escapeHTML(b.customerName)}</td>
            <td>${escapeHTML(b.movieName)}</td>
            <td>${escapeHTML(b.showDate)}</td>
            <td>${escapeHTML(b.showTime)}</td>
            <td>${escapeHTML(b.seatsBooked)}</td>
            <td>₹${Number(b.totalAmount || 0).toFixed(2)}</td>
            <td>
                <div class="d-flex gap-1">
                    <button class="btn btn-secondary btn-sm"
                        onclick="editBooking(${Number(b.bookingID)})">Edit</button>
                    <button class="btn btn-danger btn-sm"
                        onclick="deleteBooking(${Number(b.bookingID)})">Cancel</button>
                </div>
            </td>
        </tr>`).join("");
}

// Read all bookings
async function loadBookings() {
    try {
        const response = await fetch(API);
        const data = await handleResponse(response);

        document.getElementById("tableHeading").textContent = "All bookings";
        document.getElementById("viewBadge").textContent = "All";

        displayBookings(data);
    } catch (e) {
        showMessage(e.message, "danger");
    }
}

// Create or update booking
form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const id = document.getElementById("bookingID").value;
    const date = showDateInput.value;
    const time = getSelectedTime();

    if (date < getToday()) {
        showMessage("Past dates cannot be booked.", "warning");
        return;
    }

    if (showTimeSelect.value === "CUSTOM" &&
        !/^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/.test(time)) {
        showMessage("Enter a valid time, for example 02:30 PM.", "warning");
        return;
    }

    if (!time) {
        showMessage("Please select a show time.", "warning");
        return;
    }

    const booking = {
        customerName: document.getElementById("customerName").value.trim(),
        movieName: document.getElementById("movieName").value.trim(),
        showDate: date,
        showTime: time,
        seatsBooked: Number(document.getElementById("seatsBooked").value)
    };

    if (booking.seatsBooked < 1) {
        showMessage("Seats booked must be at least 1.", "warning");
        return;
    }

    try {
        const response = await fetch(id ? `${API}/${id}` : API, {
            method: id ? "PUT" : "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(booking)
        });

        await handleResponse(response);

        showMessage(id ? "Booking updated successfully!" : "Booking created successfully!");

        resetForm();
        await loadBookings();
    } catch (e) {
        showMessage(e.message, "danger");
    }
});

// Edit booking
function editBooking(id) {
    const b = currentBookings.find(item => Number(item.bookingID) === Number(id));

    if (!b) {
        showMessage("Booking not found.", "danger");
        return;
    }

    document.getElementById("bookingID").value = b.bookingID;
    document.getElementById("customerName").value = b.customerName;
    document.getElementById("movieName").value = b.movieName;
    showDateInput.value = b.showDate;
    document.getElementById("seatsBooked").value = b.seatsBooked;

    const standardTimes = [
        "09:00 AM", "11:00 AM", "01:00 PM",
        "03:00 PM", "06:00 PM", "09:00 PM"
    ];

    if (standardTimes.includes(b.showTime)) {
        showTimeSelect.value = b.showTime;
        customTimeContainer.style.display = "none";
        customTimeInput.required = false;
    } else {
        showTimeSelect.value = "CUSTOM";
        customTimeContainer.style.display = "block";
        customTimeInput.required = true;
        customTimeInput.value = b.showTime;
    }

    document.getElementById("formHeading").textContent = "Update booking";
    document.getElementById("submitButton").textContent = "Update Booking";
    document.getElementById("cancelEditButton").style.display = "inline-block";

    form.scrollIntoView({behavior: "smooth"});
}

// Delete booking
async function deleteBooking(id) {
    if (!confirm("Are you sure you want to cancel this booking?")) return;

    try {
        const response = await fetch(`${API}/${id}`, {method: "DELETE"});
        await handleResponse(response);

        showMessage("Booking cancelled successfully!");
        await loadBookings();
    } catch (e) {
        showMessage(e.message, "danger");
    }
}

// Reset form
function resetForm() {
    form.reset();

    document.getElementById("bookingID").value = "";
    document.getElementById("formHeading").textContent = "Create a booking";
    document.getElementById("submitButton").textContent = "Add Booking";
    document.getElementById("cancelEditButton").style.display = "none";

    customTimeContainer.style.display = "none";
    customTimeInput.required = false;

    showDateInput.min = getToday();
}

// Open separate report page
function openReports() {
    window.open("/reports.html", "_blank");
}

loadBookings();
