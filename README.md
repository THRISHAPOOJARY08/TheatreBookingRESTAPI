# Theatre Booking Management System

A web-based Theatre Booking Management System developed using Spring Boot and MySQL-compatible database technology to manage theatre ticket bookings efficiently.

## Features

- Add new theatre bookings.
- View all bookings.
- Update existing bookings.
- Cancel bookings.
- Search bookings by Booking ID.
- Search bookings by customer name.
- Search bookings by movie name.
- Search bookings by show date.
- Calculate total ticket amount automatically.
- Generate booking reports.
- Validate booking information.
- User-friendly web interface.

## Technologies Used

- Java 21
- Spring Boot 3.3.5
- Spring Web
- Spring Data JPA
- MySQL / TiDB Cloud
- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Maven
- Docker
- Render
- Git and GitHub

## Booking Details

The system manages the following information:

- Booking ID
- Customer Name
- Movie Name
- Show Date
- Show Time
- Seats Booked
- Total Amount

## Validation Rules

- Customer name is required.
- Movie name is required.
- Show date must be selected.
- Show time must be selected.
- Number of seats must be provided.
- Past show dates are restricted by the frontend.
- Total amount is calculated automatically by the backend.
- Ticket price is ₹200 per seat.

## Database Setup

1. Create a MySQL database or configure a TiDB Cloud database.
2. Create a database named `theatre_db` if using the local MySQL configuration.
3. Configure the database connection URL in the application environment.
4. Set the database username and password using environment variables.
5. Ensure the database is accessible before running the application.

### Environment Variables

Configure the following variables:

| Variable | Description |
|---|---|
| `DB_URL` | Database JDBC connection URL |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `PORT` | Application port |

**Note:** Do not upload actual database passwords or sensitive credentials to GitHub.

## How to Run

1. Clone this repository.

   ```bash
   git clone https://github.com/THRISHAPOOJARY08/TheatreBookingRESTAPI.git
   ```

2. Open the project in Eclipse IDE or another Java IDE.

3. Configure the database connection and environment variables.

4. Build the project.

   ```bash
   mvn clean install
   ```

5. Run the Spring Boot application.

   ```bash
   mvn spring-boot:run
   ```

6. Open your browser and visit:

   `http://localhost:8080`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/theatre-bookings` | Get all bookings |
| GET | `/api/v1/theatre-bookings/{id}` | Get booking by ID |
| POST | `/api/v1/theatre-bookings` | Create a new booking |
| PUT | `/api/v1/theatre-bookings/{id}` | Update a booking |
| DELETE | `/api/v1/theatre-bookings/{id}` | Cancel a booking |
| GET | `/api/v1/theatre-bookings/reports/date` | Find bookings by date |
| GET | `/api/v1/theatre-bookings/reports/movie` | Find bookings by movie |
| GET | `/api/v1/theatre-bookings/reports/customer` | Find bookings by customer |

## Live Demo

Deployed Website: https://theatre-booking-qn1z.onrender.com

## Screenshots

### Home Page

<img src="Screenshots/homepage.png" width="600" alt="Home Page">

### Booking Page

<img src="Screenshots/Booking.png" width="600" alt="Booking Page">

### All Booking Reports

<img src="Screenshots/allReports.png" width="600" alt="All Booking Reports">

### Find Booking by Customer

<img src="Screenshots/findByCustomer.png" width="600" alt="Find Booking by Customer">

### Find Booking by Date

<img src="Screenshots/findByDate.png" width="600" alt="Find Booking by Date">

### Find Booking by Movie

<img src="Screenshots/findByMovie.png" width="600" alt="Find Booking by Movie">

## Author

**Name:** Thrisha

**USN:** 4AL24CS211

**GitHub:** https://github.com/THRISHAPOOJARY08
