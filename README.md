# Wanderly — Smart Travel Discovery & Booking App

A simple, responsive travel discovery and booking prototype inspired by the supplied Wanderly mobile UI reference.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- Node.js
- Express

No React, frontend framework, database, or build tool is required.

## Features

- Travel discovery dashboard with destination cards.
- Popular, Latest and All destination filters.
- Live search by destination, city or country.
- Destination details with weather-style information, duration and rating.
- Save destinations (stored in browser localStorage).
- Upcoming trip schedule with join/leave demo interaction.
- Booking request form with client-side and Express validation.
- Responsive layout for desktop, tablet and mobile.
- Express JSON API for destinations, schedule and booking requests.

## Run locally

Install Node.js 18 or newer, then:

```bash
git clone https://github.com/jayDevCodes/Wanderly-Smart-Travel-Discovery-Booking-App.git
cd Wanderly-Smart-Travel-Discovery-Booking-App
npm install
npm start
```

Open **http://localhost:3000**.

For development with Node's watch mode:

```bash
npm run dev
```

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server health check |
| GET | `/api/destinations` | List destinations |
| GET | `/api/destinations/:id` | Get one destination |
| GET | `/api/schedule` | Get sample trip schedule |
| POST | `/api/bookings` | Validate and create a booking request |
| GET | `/api/bookings` | View booking requests in this server session |

### Example booking request

```json
{
  "destinationId": "london",
  "fullName": "Vani Sharma",
  "email": "vani@example.com",
  "travelDate": "2027-02-15",
  "travelers": 2
}
```

## Project structure

```
.
├── package.json
├── server.js
├── public
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── README.md
```

## Notes

This is a frontend + Express demo. Destination content and trip schedule are sample data. Booking requests are held in server memory and will reset when the server restarts. No payment is collected and no real travel reservation is made. A production release would need a database, authentication, a real booking provider, verified live prices and weather data, and secure payment integration.

## License

No license has been specified yet.
