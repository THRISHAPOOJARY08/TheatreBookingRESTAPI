## Application Screenshots

### 1. Home Page
<img src="Screenshots/homepage.png" width="600" alt="Home Page">

### 2. Booking Page
<img src="Screenshots/Booking.png" width="600" alt="Booking Page">

### 3. All Booking Reports
<img src="Screenshots/allReports.png" width="600" alt="All Booking Reports">

### 4. Find Booking by Customer
<img src="Screenshots/findByCustomer.png" width="600" alt="Find Booking by Customer">

### 5. Find Booking by Date
<img src="Screenshots/findByDate.png" width="600" alt="Find Booking by Date">

### 6. Find Booking by Movie
<img src="Screenshots/findByMovie.png" width="600" alt="Find Booking by Movie">




# Theatre Ticket Booking Management System

Full-stack mini-project: Spring Boot REST API, Spring Data JPA, MySQL, Lombok, Validation, HTML5, Bootstrap 5 and Vanilla JavaScript.

## Requirements
- Java 17
- Maven (or Maven wrapper)
- MySQL 8+

## Database setup
Run in MySQL:
```sql
CREATE DATABASE theatre_db;
```
Set your MySQL credentials in `src/main/resources/application.properties`, or set environment variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`. Hibernate creates/updates the table using `ddl-auto=update`.

## Run
```bash
mvn spring-boot:run
```
Open http://localhost:8080

## Fixed demo pricing
The service calculates ticket amount at ₹200 per seat. Change `UNIT_PRICE` in `TheatreServiceImpl` if your evaluator specifies another price.

## REST endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/theatre-bookings` | Add booking (201) |
| GET | `/api/v1/theatre-bookings` | List all (200) |
| GET | `/api/v1/theatre-bookings/{id}` | Get by ID (200/404) |
| PUT | `/api/v1/theatre-bookings/{id}` | Update (200/404) |
| DELETE | `/api/v1/theatre-bookings/{id}` | Cancel (204/404) |
| GET | `/api/v1/theatre-bookings/reports/date?showDate=2026-12-01` | Date report |
| GET | `/api/v1/theatre-bookings/reports/movie?movieName=Interstellar` | Movie report |
| GET | `/api/v1/theatre-bookings/reports/customer?customerName=Thrisha` | Customer report |

## Sample POST body
```json
{
  "customerName": "Thrisha",
  "movieName": "Interstellar",
  "showDate": "2026-12-01",
  "showTime": "02:30 PM",
  "seatsBooked": 3
}
```
The amount is calculated server-side. The frontend doesn't supply it.

## Docker
Ensure Docker Engine and Compose are installed, then run:
```bash
docker compose up --build
```
Visit http://localhost:8080. To stop:
```bash
docker compose down
```
To also delete stored database data:
```bash
docker compose down -v
```

## Assessment features
- Layered controller/service/repository/entity architecture
- CRUD and three derived report queries
- DTO validation and structured validation errors
- Responsive Bootstrap frontend, edit/delete confirmation, report triggers
- Server-side amount calculation and persistent MySQL data
