
const API_URL = "/api/v1/theatre-bookings";

let allBookings = [];
let currentReport = [];


// Run when page loads
document.addEventListener("DOMContentLoaded", function () {

    loadBookings();

    document.getElementById("dateReportButton")
        .addEventListener("click", filterByDate);

    document.getElementById("movieReportButton")
        .addEventListener("click", filterByMovie);

    document.getElementById("customerReportButton")
        .addEventListener("click", filterByCustomer);

    document.getElementById("upcomingButton")
        .addEventListener("click", showUpcomingBookings);

    document.getElementById("allButton")
        .addEventListener("click", showAllBookings);

    document.getElementById("downloadPdfBtn")
        .addEventListener("click", downloadPDF);

});


// Load all bookings from backend
async function loadBookings() {

    const tbody = document.getElementById("reportTableBody");

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to retrieve bookings.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid booking data received.");
        }

        allBookings = data;

        populateDropdowns();

        showUpcomingBookings();

    } catch (error) {

        console.error("Error loading bookings:", error);

        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4 text-danger">
                    Unable to load bookings. Please refresh the page.
                </td>
            </tr>
        `;

        showMessage(error.message, "danger");

    }

}


// Populate Movie and Customer dropdowns
function populateDropdowns() {

    const movieDropdown = document.getElementById("reportMovie");

    const customerDropdown = document.getElementById("reportCustomer");

    const movies = [
        ...new Set(
            allBookings
                .map(booking => booking.movieName)
                .filter(Boolean)
        )
    ].sort();

    const customers = [
        ...new Set(
            allBookings
                .map(booking => booking.customerName)
                .filter(Boolean)
        )
    ].sort();

    movieDropdown.innerHTML =
        '<option value="">Select movie</option>';

    customerDropdown.innerHTML =
        '<option value="">Select customer</option>';

    movies.forEach(movie => {

        const option = document.createElement("option");

        option.value = movie;

        option.textContent = movie;

        movieDropdown.appendChild(option);

    });

    customers.forEach(customer => {

        const option = document.createElement("option");

        option.value = customer;

        option.textContent = customer;

        customerDropdown.appendChild(option);

    });

}


// Search bookings by date
function filterByDate() {

    const selectedDate =
        document.getElementById("reportDate").value;

    if (!selectedDate) {

        showMessage("Please select a show date.", "warning");

        return;

    }

    const results = allBookings.filter(
        booking => booking.showDate === selectedDate
    );

    displayReport(
        results,
        "Bookings by Date",
        "Reservations scheduled for " + formatDate(selectedDate)
    );

}


// Search bookings by movie
function filterByMovie() {

    const selectedMovie =
        document.getElementById("reportMovie").value;

    if (!selectedMovie) {

        showMessage("Please select a movie.", "warning");

        return;

    }

    const results = allBookings.filter(
        booking =>
            booking.movieName?.toLowerCase() ===
            selectedMovie.toLowerCase()
    );

    displayReport(
        results,
        "Bookings by Movie",
        "Reservations for " + selectedMovie
    );

}


// Search bookings by customer
function filterByCustomer() {

    const selectedCustomer =
        document.getElementById("reportCustomer").value;

    if (!selectedCustomer) {

        showMessage("Please select a customer.", "warning");

        return;

    }

    const results = allBookings.filter(
        booking =>
            booking.customerName?.toLowerCase() ===
            selectedCustomer.toLowerCase()
    );

    displayReport(
        results,
        "Bookings by Customer",
        "Reservations made by " + selectedCustomer
    );

}


// Display upcoming bookings
function showUpcomingBookings() {

    const today = getTodayDate();

    const results = allBookings.filter(
        booking => booking.showDate >= today
    );

    displayReport(
        results,
        "Upcoming Bookings",
        "Bookings scheduled for today and future dates."
    );

}


// Display all bookings
function showAllBookings() {

    displayReport(
        allBookings,
        "All Bookings",
        "Complete list of theatre reservations."
    );

}


// Display selected report
function displayReport(bookings, heading, description) {

    currentReport = [...bookings];

    document.getElementById("reportHeading").textContent = heading;

    document.getElementById("reportDescription").textContent =
        description;

    document.getElementById("reportBookingCount").textContent =
        bookings.length;

    const totalSeats = bookings.reduce(
        (total, booking) =>
            total + Number(booking.seatsBooked || 0),
        0
    );

    document.getElementById("reportSeatCount").textContent =
        totalSeats;

    const tbody = document.getElementById("reportTableBody");

    tbody.innerHTML = "";

    if (bookings.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center py-4">
                    No bookings found.
                </td>
            </tr>
        `;

        showMessage(
            "No bookings found for the selected report.",
            "info"
        );

        return;

    }

    const sortedBookings = [...bookings].sort((a, b) => {

        const dateComparison =
            String(a.showDate).localeCompare(String(b.showDate));

        if (dateComparison !== 0) {
            return dateComparison;
        }

        return Number(a.bookingID) - Number(b.bookingID);

    });

    sortedBookings.forEach(booking => {

        const row = document.createElement("tr");

        const values = [

            booking.bookingID,

            booking.customerName,

            booking.movieName,

            formatDate(booking.showDate),

            booking.showTime,

            booking.seatsBooked,

            formatCurrency(booking.totalAmount)

        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "-";

            row.appendChild(cell);

        });

        tbody.appendChild(row);

    });

    showMessage(
        bookings.length + " booking(s) found.",
        "success"
    );

}


// Format date as DD-MM-YYYY
function formatDate(date) {

    if (!date) return "-";

    const parts = String(date).split("-");

    if (parts.length !== 3) return date;

    return `${parts[2]}-${parts[1]}-${parts[0]}`;

}


// Get today's date as YYYY-MM-DD
function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Website currency formatting
function formatCurrency(amount) {

    return "₹" + Number(amount || 0).toFixed(2);

}


// Display messages
function showMessage(message, type) {

    const messageBox = document.getElementById("reportMessage");

    messageBox.innerHTML = "";

    const alert = document.createElement("div");

    alert.className = `alert alert-${type}`;

    alert.textContent = message;

    messageBox.appendChild(alert);

}


// Download formatted PDF
function downloadPDF() {

    // Check jsPDF
    if (!window.jspdf || !window.jspdf.jsPDF) {

        alert("jsPDF library is not loaded. Please check the library files.");

        return;

    }

    const { jsPDF } = window.jspdf;

    // Check AutoTable
    if (typeof jsPDF.API.autoTable !== "function") {

        alert("PDF table library is not loaded. Please check the AutoTable file.");

        return;

    }

    // Check report records
    if (currentReport.length === 0) {

        alert("There are no bookings available in this report to download.");

        return;

    }

    // Create landscape A4 PDF
    const doc = new jsPDF("landscape", "mm", "a4");

    const heading =
        document.getElementById("reportHeading").textContent.trim();

    const description =
        document.getElementById("reportDescription").textContent.trim();

    const bookingCount =
        document.getElementById("reportBookingCount").textContent;

    const seatCount =
        document.getElementById("reportSeatCount").textContent;


    // CINÉBOOK heading
    doc.setFont("helvetica", "bold");

    doc.setFontSize(22);

    doc.setTextColor(166, 93, 69);

    doc.text("CINEBOOK", 148.5, 17, {
        align: "center"
    });


    // Subtitle
    doc.setFontSize(10);

    doc.setFont("helvetica", "normal");

    doc.setTextColor(90, 90, 90);

    doc.text(
        "THEATRE BOOKING MANAGEMENT SYSTEM",
        148.5,
        23,
        { align: "center" }
    );


    // Report title
    doc.setFont("helvetica", "bold");

    doc.setFontSize(16);

    doc.setTextColor(35, 35, 35);

    doc.text(heading, 14, 36);


    // Report description
    doc.setFont("helvetica", "normal");

    doc.setFontSize(9);

    doc.setTextColor(90, 90, 90);

    doc.text(description, 14, 43);


    // Generated date
    const generatedDate =
        new Date().toLocaleDateString("en-IN");

    doc.text(
        "Generated on: " + generatedDate,
        280,
        43,
        { align: "right" }
    );


    // Booking statistics
    doc.setFont("helvetica", "bold");

    doc.setFontSize(10);

    doc.setTextColor(50, 50, 50);

    doc.text(
        "Bookings Found: " + bookingCount,
        14,
        54
    );

    doc.text(
        "Seats Reserved: " + seatCount,
        95,
        54
    );


    // Prepare PDF table rows
    const tableRows = currentReport.map(booking => [

        booking.bookingID ?? "-",

        booking.customerName ?? "-",

        booking.movieName ?? "-",

        formatDate(booking.showDate),

        booking.showTime ?? "-",

        booking.seatsBooked ?? 0,

        // Rs. is used because standard Helvetica
        // does not properly support the ₹ symbol.
        "Rs." + Number(booking.totalAmount || 0).toFixed(2)

    ]);


    // Generate formatted PDF table
    doc.autoTable({

        head: [[

            "Booking ID",
            "Customer",
            "Movie",
            "Date",
            "Time",
            "Seats",
            "Total Amount"

        ]],

        body: tableRows,

        startY: 62,

        theme: "grid",

        styles: {

            font: "helvetica",

            fontSize: 9,

            cellPadding: 3,

            overflow: "linebreak",

            textColor: [40, 40, 40],

            lineColor: [210, 210, 210],

            lineWidth: 0.2

        },

        headStyles: {

            fillColor: [166, 93, 69],

            textColor: [255, 255, 255],

            fontStyle: "bold",

            halign: "center"

        },

        alternateRowStyles: {

            fillColor: [248, 245, 242]

        },

        margin: {

            top: 12,

            left: 14,

            right: 14,

            bottom: 18

        },

        didDrawPage: function () {

            const pageNumber =
                doc.internal.getNumberOfPages();

            const pageHeight =
                doc.internal.pageSize.getHeight();

            const pageWidth =
                doc.internal.pageSize.getWidth();

            doc.setFontSize(8);

            doc.setTextColor(120, 120, 120);

            doc.text(
                "CINEBOOK | Theatre Booking Management",
                14,
                pageHeight - 8
            );

            doc.text(
                "Page " + pageNumber,
                pageWidth - 14,
                pageHeight - 8,
                { align: "right" }
            );

        }

    });


    // Save PDF
    const safeName = heading.replace(/[^a-z0-9]/gi, "_");

    doc.save("CINEBOOK_" + safeName + ".pdf");

}
