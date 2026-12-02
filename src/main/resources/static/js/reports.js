
const API = "/api/v1/theatre-bookings";

const reportTableBody = document.getElementById("reportTableBody");
const reportMessage = document.getElementById("reportMessage");

let allBookings = [];
let currentResults = [];

function getToday() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

document.getElementById("reportDate").min = getToday();

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showReportMessage(message, type = "success") {
    reportMessage.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${escapeHTML(message)}
        </div>
    `;

    window.setTimeout(() => {
        reportMessage.innerHTML = "";
    }, 4500);
}

async function apiRequest(url) {
    const response = await fetch(url);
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
        throw new Error(
            data?.message ||
            data?.error ||
            `Request failed with status ${response.status}`
        );
    }

    return data;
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

function updateReportStatistics(data) {
    document.getElementById("reportBookingCount").textContent = data.length;

    const totalSeats = data.reduce(
        (total, booking) => total + Number(booking.seatsBooked || 0), 0
    );

    document.getElementById("reportSeatCount").textContent = totalSeats;
}

function displayReport(data) {
    currentResults = data;

    updateReportStatistics(data);

    if (!data.length) {
        reportTableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    <div class="empty-state">
                        <strong>No bookings found</strong>
                        No records match the selected report.
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    reportTableBody.innerHTML = data.map(booking => `
        <tr>
            <td>#${escapeHTML(booking.bookingID)}</td>
            <td>${escapeHTML(booking.customerName)}</td>
            <td>${escapeHTML(booking.movieName)}</td>
            <td>${escapeHTML(booking.showDate)}</td>
            <td>${escapeHTML(booking.showTime)}</td>
            <td>${escapeHTML(booking.seatsBooked)}</td>
            <td>${formatAmount(booking.totalAmount)}</td>
        </tr>
    `).join("");
}

function populateDropdowns(data) {
    const upcoming = data.filter(
        booking => booking.showDate >= getToday()
    );

    const movies = [...new Set(
        upcoming.map(booking => booking.movieName).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    const customers = [...new Set(
        upcoming.map(booking => booking.customerName).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));

    const movieSelect = document.getElementById("reportMovie");
    const customerSelect = document.getElementById("reportCustomer");

    movieSelect.innerHTML = '<option value="">Select movie</option>';
    customerSelect.innerHTML = '<option value="">Select customer</option>';

    movies.forEach(movie => {
        const option = document.createElement("option");
        option.value = movie;
        option.textContent = movie;
        movieSelect.appendChild(option);
    });

    customers.forEach(customer => {
        const option = document.createElement("option");
        option.value = customer;
        option.textContent = customer;
        customerSelect.appendChild(option);
    });
}

function setReportHeading(heading, description) {
    document.getElementById("reportHeading").textContent = heading;
    document.getElementById("reportDescription").textContent = description;
}

async function loadAllBookings() {
    reportTableBody.innerHTML = `
        <tr><td colspan="7" class="text-center py-4">Loading...</td></tr>
    `;

    try {
        const result = await apiRequest(API);
        allBookings = Array.isArray(result) ? result : [];

        populateDropdowns(allBookings);
        showUpcomingBookings();

    } catch (error) {
        reportTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-danger py-4">
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
        showReportMessage(error.message, "danger");
    }
}

function showUpcomingBookings() {
    const upcoming = allBookings.filter(
        booking => booking.showDate >= getToday()
    );

    setReportHeading(
        "Upcoming Bookings",
        "Bookings scheduled for today and future dates."
    );

    displayReport(upcoming);
}

function showAllBookings() {
    setReportHeading(
        "All Bookings",
        "All booking records, including past bookings."
    );

    displayReport(allBookings);
}

async function reportByDate() {
    const date = document.getElementById("reportDate").value;

    if (!date) {
        showReportMessage("Please select a show date.", "danger");
        return;
    }

    if (date < getToday()) {
        showReportMessage("Past dates cannot be selected.", "danger");
        return;
    }

    try {
        const params = new URLSearchParams({ showDate: date });

        const result = await apiRequest(
            `${API}/reports/date?${params.toString()}`
        );

        setReportHeading(
            "Date Report",
            `Bookings scheduled for ${date}.`
        );

        displayReport(Array.isArray(result) ? result : []);

    } catch (error) {
        showReportMessage(error.message, "danger");
    }
}

async function reportByMovie() {
    const movie = document.getElementById("reportMovie").value;

    if (!movie) {
        showReportMessage("Please select a movie.", "danger");
        return;
    }

    try {
        const params = new URLSearchParams({ movieName: movie });

        const result = await apiRequest(
            `${API}/reports/movie?${params.toString()}`
        );

        const upcoming = (Array.isArray(result) ? result : [])
            .filter(booking => booking.showDate >= getToday());

        setReportHeading(
            "Movie Report",
            `Upcoming bookings for ${movie}.`
        );

        displayReport(upcoming);

    } catch (error) {
        showReportMessage(error.message, "danger");
    }
}

async function reportByCustomer() {
    const customer = document.getElementById("reportCustomer").value;

    if (!customer) {
        showReportMessage("Please select a customer.", "danger");
        return;
    }

    try {
        const params = new URLSearchParams({ customerName: customer });

        const result = await apiRequest(
            `${API}/reports/customer?${params.toString()}`
        );

        const upcoming = (Array.isArray(result) ? result : [])
            .filter(booking => booking.showDate >= getToday());

        setReportHeading(
            "Customer Report",
            `Upcoming bookings for ${customer}.`
        );

        displayReport(upcoming);

    } catch (error) {
        showReportMessage(error.message, "danger");
    }
}

document.getElementById("dateReportButton")
    .addEventListener("click", reportByDate);

document.getElementById("movieReportButton")
    .addEventListener("click", reportByMovie);

document.getElementById("customerReportButton")
    .addEventListener("click", reportByCustomer);

document.getElementById("upcomingButton")
    .addEventListener("click", showUpcomingBookings);

document.getElementById("allButton")
    .addEventListener("click", showAllBookings);

loadAllBookings();
