# Booking System

A full-stack booking management backend built with **Python, Flask, and PostgreSQL**. The system allows authenticated users to browse resources, check availability, create bookings, and cancel their reservations while preventing overlapping bookings—even when multiple users attempt to book the same resource simultaneously.

## Features

- **User Authentication:** User registration, login, logout, and session-based authentication.
- **Role-Based Access Control:** Separate permissions for regular users and administrators.
- **Resource Management:** View available resources and their operating hours.
- **Real-Time Availability:** Check resource availability through 30-minute time slots.
- **Booking Management:** Create, view, and cancel bookings.
- **Booking Validation:** Enforces booking limits, operating hours, time intervals, and date restrictions.
- **Concurrency Protection:** Uses PostgreSQL row-level locking and exclusion constraints to prevent overlapping confirmed bookings.
- **Automated Testing:** Includes unit tests and concurrency tests to verify booking behavior.

## Tech Stack

| Technology | Purpose |
|---|---|
| Python | Backend programming language |
| Flask | REST API framework |
| PostgreSQL | Relational database |
| pg8000 | PostgreSQL database driver |
| Werkzeug | Password hashing and authentication utilities |
| python-dotenv | Environment variable management |
| unittest | Automated testing |

## Project Structure

```text
booking-app/
│
├── backend/
│   ├── app.py
│   ├── auth.py
│   ├── admin.py
│   ├── bookings.py
│   ├── resources.py
│   ├── routes.py
│   ├── db.py
│   ├── errors.py
│   ├── rules.py
│   └── timeutils.py
│
├── sql/
│   ├── schema.sql
│   └── seed.sql
│
├── tests/
│
├── docs/
│   └── api.md
│
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

## Getting Started

Follow these instructions to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/chodith26/booking-app.git
cd booking-app
```

### 2. Create and activate a virtual environment

**Windows PowerShell:**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 4. Set up the PostgreSQL database

Create a PostgreSQL database, for example:

```sql
CREATE DATABASE booking_dev;
```

Execute the SQL files in the following order using pgAdmin or another PostgreSQL client:

1. `sql/schema.sql`
2. `sql/seed.sql`

The schema file creates the required database tables and constraints. The seed file inserts sample data for development and testing.

### 5. Configure environment variables

Create a `.env` file in the project root by copying `.env.example`.

```powershell
Copy-Item .env.example .env
```

Configure the following variables with your local PostgreSQL credentials:

```env
SECRET_KEY=your_secret_key
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=booking_dev
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
APP_ENV=development
```

Generate a secure secret key rather than using the example value.

**Important:** Never commit your `.env` file or expose database credentials and secret keys publicly.

### 6. Run the application

From the project root:

```powershell
python -m backend.app
```

The Flask development server runs at:

```text
http://127.0.0.1:5000
```

## API Endpoints

All API endpoints use the `/api` prefix.

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in | No |
| POST | `/api/auth/logout` | Log out | No |
| GET | `/api/auth/me` | Get current user | Yes |
| GET | `/api/resources/` | List active resources | Yes |
| GET | `/api/resources/<id>` | Get resource details | Yes |
| GET | `/api/resources/<id>/availability` | Check resource availability | Yes |
| POST | `/api/bookings` | Create a booking | Yes |
| GET | `/api/bookings/mine` | View personal bookings | Yes |
| POST | `/api/bookings/<id>/cancel` | Cancel a booking | Yes |
| GET | `/api/admin/bookings` | View bookings as an administrator | Admin |
| GET | `/api/health` | Check API and database health | No |

For detailed request formats, response examples, and error codes, see **[API Documentation](docs/api.md)**.

## Booking Rules and Concurrency

The system applies multiple layers of validation and database-level protection.

- Bookings must follow the resource's operating hours.
- Booking times must follow a 30-minute interval grid.
- Bookings are restricted to the permitted booking date range.
- Each user can have a maximum of three upcoming confirmed bookings.
- Cancelled bookings do not block availability.
- Booking intervals use the half-open format `[start, end)`, allowing consecutive bookings without treating them as overlapping.
- All booking input timestamps must include a timezone offset. The application uses Indian Standard Time (IST, UTC+05:30) for booking rules and availability.

### Preventing Double Bookings

Two PostgreSQL mechanisms protect against overlapping bookings:

1. **Row-Level Locking (`FOR UPDATE`):** Serializes booking requests for the same resource while the application checks availability and creates a booking.
2. **Exclusion Constraint:** Provides database-level protection against overlapping confirmed bookings, even if a request bypasses the application's locking logic.

Together, these mechanisms provide defense in depth against concurrent booking conflicts.

## Running Tests

Run the automated test suite from the project root:

```powershell
python -m unittest discover -s tests -v
```

The tests cover application behavior, validation, authentication, and booking protection.

The concurrency tests exercise simultaneous booking requests against the threaded Flask server and PostgreSQL database.

## Security Considerations

- Passwords are stored as password hashes, not plaintext.
- Password hashes are not included in API responses.
- Session-based authentication protects restricted endpoints.
- Administrator endpoints enforce role-based authorization.
- SQL queries use parameterized inputs.
- User identity is obtained from the authenticated session.
- Database transactions are rolled back when errors occur.
- Sensitive configuration is stored in environment variables.

## Current Status

**Phase 1 — Backend and Booking Concurrency Protection**

The backend API, authentication, resource availability, booking management, database constraints, and concurrency protections have been implemented and tested.

---

**Author:** [Koduru Chodith Sai](https://github.com/chodith26)

**GitHub Repository:** https://github.com/chodith26/booking-app