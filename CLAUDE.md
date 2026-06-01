# CLAUDE.md — Flight Management System

This file gives Claude Code the context it needs to work on this repo. Read it before making changes.

## Project overview

Internal **Flight Booking Management System** for airline staff. Customers do not log in — staff record everything (aircraft setup, flights, bookings, payments) on the customers' behalf. Each booking is for **one passenger record, but may contain multiple flight segments**.

Course project: CPE241 (KMUTT). Brand in UI: **"Sun and Sky" — Airplane Operation System**.

## Tech stack

- **Frontend:** React 18 + Vite + plain CSS + JavaScript (no TypeScript, no Tailwind, no UI library)
- **Backend:** Node.js + Express (JavaScript)
- **Database:** Supabase (Postgres). Schema already exists in Supabase — **do not** create migration files. Just connect and query.
- **Auth:** Supabase Auth (email/password) for staff users
- **HTTP client:** `fetch` or `axios` on the frontend (pick `axios` for consistency)
- **Supabase SDK:** `@supabase/supabase-js` on the **backend only**

## Architecture — 3-tier, strict separation

```
┌────────────┐   HTTP/JSON   ┌───────────────┐   supabase-js   ┌──────────┐
│  React UI  │ ────────────► │  Express API  │ ──────────────► │ Supabase │
│  (frontend)│ ◄──────────── │  (backend)    │ ◄────────────── │ Postgres │
└────────────┘               └───────────────┘                 └──────────┘
```

**Hard rules:**
1. Frontend **never** talks to Supabase directly for data. All data access goes through the Express API.
2. Frontend **does** talk to Supabase Auth directly (sign in, get JWT). It then sends the JWT as `Authorization: Bearer <token>` to the Express API.
3. Backend holds the **service role key** in env vars. Never expose it to the frontend, never log it, never commit it.
4. Backend verifies the JWT on every protected route before doing any DB work.

## Repo layout

```
/
├── CLAUDE.md                ← this file
├── README.md
├── .gitignore
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── public/
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── api/             ← axios instance + per-resource API modules
│       │   ├── client.js
│       │   ├── bookings.js
│       │   ├── flights.js
│       │   └── ...
│       ├── auth/            ← Supabase auth client + AuthContext
│       │   ├── supabase.js
│       │   └── AuthContext.jsx
│       ├── pages/           ← one folder per screen from the Figma
│       │   ├── Dashboard/
│       │   ├── Bookings/
│       │   ├── Flights/
│       │   ├── AircraftType/
│       │   ├── SeatConfiguration/
│       │   ├── AirportInformation/
│       │   ├── Passenger/
│       │   └── Reports/
│       ├── components/      ← reusable UI (Sidebar, Table, Modal, FormField, …)
│       ├── styles/          ← global.css + component css modules or plain .css
│       └── utils/
└── backend/
    ├── package.json
    ├── .env.example         ← committed; .env is gitignored
    └── src/
        ├── index.js         ← express bootstrap
        ├── supabase.js      ← service-role client (singleton)
        ├── middleware/
        │   ├── auth.js      ← verifies Supabase JWT
        │   └── error.js     ← central error handler
        ├── routes/          ← one file per resource
        │   ├── airports.js
        │   ├── aircraftTypes.js
        │   ├── aircrafts.js
        │   ├── seatClasses.js
        │   ├── aircraftConfig.js
        │   ├── flights.js
        │   ├── flightPrices.js
        │   ├── flightSeats.js
        │   ├── passengers.js
        │   ├── bookings.js
        │   ├── bookingPassengers.js
        │   ├── bookingSegments.js
        │   ├── payments.js
        │   ├── paymentLines.js
        │   ├── paymentMethods.js
        │   ├── checkIn.js
        │   ├── flightChanges.js
        │   └── reports.js
        └── lib/              ← shared query helpers, validators
```

## Environment variables

**`backend/.env`** (gitignored):
```
PORT=4000
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service role key — backend only>
SUPABASE_JWT_SECRET=<from Supabase dashboard, used to verify user JWTs>
CORS_ORIGIN=http://localhost:5173
```

**`frontend/.env`** (gitignored; Vite requires `VITE_` prefix):
```
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key — safe for the browser>
```

Both folders must contain a committed `.env.example` with the same keys and empty values.

## API conventions

Base path: `/api/v1`. Every route returns JSON.

| Verb | Path | Purpose |
|------|------|---------|
| GET    | `/api/v1/<resource>`         | list (supports `?` query filters) |
| GET    | `/api/v1/<resource>/:id`     | get one |
| POST   | `/api/v1/<resource>`         | create |
| PUT    | `/api/v1/<resource>/:id`     | full update |
| PATCH  | `/api/v1/<resource>/:id`     | partial update |
| DELETE | `/api/v1/<resource>/:id`     | delete |

Reports live under `/api/v1/reports/<report-name>` and accept filter query params (date ranges, status, sort).

**Standard response envelope:**
```json
// success
{ "data": <object or array>, "meta": { ... optional } }

// error
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [...] } }
```

**Status codes (from the spec):**
- `201 CREATED` — insert succeeded
- `400 VALIDATION_ERROR` — missing/invalid fields
- `404 NOT_FOUND` — id doesn't exist
- `409 CONFLICT` — duplicate (e.g. duplicate airport code)
- `422 LOGIC_ERROR` — business rule violation (e.g. departure airport == destination)

Every protected route runs `requireAuth` middleware that verifies the Supabase JWT and attaches `req.user`.

## Database — the tables already exist

**Do not** write migrations or `CREATE TABLE` statements. The schema is already in Supabase. The full ERD and table definitions are in the project doc (sections 5.2–5.18 of `Flight_Management_CPE241_Flight_Management.pdf`). Read that PDF for column names, types, PK/FK, and RI rules before touching a resource.

Tables (snake_case in code, but actual table names are lowercase per the spec):

- `airport` (PK: airportcode)
- `aircraft_type` (PK: aircrafttypeid)
- `seat_class` (PK: seatclassid)
- `payment_method` (PK: methodid)
- `passenger` (PK: passengerid)
- `aircraft` (PK: aircraftid, FK: aircrafttypeid)
- `aircraft_seat_config` (composite PK: aircraftid + seatclassid)
- `flight` (PK: flightno, FKs: departureairportcode, destinationairportcode, aircraftid)
- `flight_seat_price` (composite PK: flightno + seatclassid)
- `flight_seat` (composite PK: flightno + seatnumber)
- `booking` (PK: bookingno, FK: staffid)
- `booking_passenger` (PK: bookingpassengerid, FKs: bookingno, passengerid)
- `booking_segment` (PK: bookingsegmentid, FKs: bookingpassengerid, flightno, seatclassid)
- `payment` (PK: paymentno, FK: methodid)
- `payment_line` (composite PK: paymentno + bookingno)
- `check_in` (PK: checkinid, FK: bookingsegmentid)
- `flight_change` (PK: changeid, FKs: oldbookingsegmentid, newflightno)

RI constraints (Cascade vs Restrict) are listed per table in the spec — respect them when writing delete/update logic. In particular:
- Deleting an `aircraft` cascades to `aircraft_seat_config`.
- Deleting a `flight` cascades to `flight_seat_price`, `flight_seat`.
- Deleting a `booking_passenger` cascades to `booking_segment`.
- Most master tables (airport, aircraft_type, seat_class, payment_method, passenger) are **Restrict on Delete** — surface a 422 with a useful message if the user tries.

## Business rules to enforce in the API

1. **Booking flow** (see Figma & spec):
   - A booking has one or more passengers (BOOKING_PASSENGER) and one or more flight segments per passenger (BOOKING_SEGMENT).
   - `totalamount` on `booking` = sum of `seatprice` across all its segments. Compute it server-side; don't trust the client.
   - `seat_number` on a segment can be NULL (assigned later at check-in).
2. **Flight setup:**
   - `departureairportcode !== destinationairportcode` (422 otherwise).
   - `arrivaldatetime` = `departuredatetime + duration` minutes. Compute server-side.
   - `aircraftid` must reference an `aircraft` whose `status = 'Active'`.
3. **Seat configuration:**
   - Sum of `capacity` across all classes for an aircraft must not exceed `aircraft_type.basecapacity`.
4. **Payment:**
   - Sum of `payment_line.amountdue` for a payment should equal `payment.amountpaid`.
5. **Passenger uniqueness:** `passportno` is unique. Return 409 on duplicate insert.
6. **Airport uniqueness:** `airportcode` is unique. Return 409 on duplicate.

## Reports

Six team members, three reports each (2 simple + 1 analysis). All filterable by date range and sort order. Implement each as a single endpoint under `/api/v1/reports/`:

- Kawinpob — aircraft-types, seat-config-per-aircraft, avg-capacity-per-type
- Pawarut — price-by-route, flights-by-route, revenue-per-route
- Panyakorn — bookings-by-date, booking-detail, bookings-per-month
- Ivan — daily-schedule, schedules-by-date, monthly-frequency-by-route
- Korapin — payments-by-date, payment-detail-per-booking, monthly-payment-revenue
- Phureeruch — passenger-manifest, seat-assignment-list, passenger-count-per-flight

Each report endpoint returns `{ data: [...], meta: { filters: {...} } }`. Heavy aggregations should be Postgres views or RPC functions on Supabase, called from the backend.

## UI conventions

- **Layout:** persistent left sidebar (dark navy) + main content area (light gray). Matches the Figma prototype linked in the project doc.
- **Sidebar sections:** OVERVIEW (Dashboard) → OPERATIONS (Bookings, Flight) → MANAGEMENT (Aircraft Type, Seat Configuration, Airport Information, Passenger) → REPORT (Reports).
- **Add Booking is a 4-step wizard:** Trip Details → Passengers → Seat Class → Payment. Use a stepper component at the top. Don't ship until all four steps are reachable.
- **Tables** for list views, **modal dialogs** for add/edit on simple forms, **full-page forms** for Flight setup and Booking wizard.
- **Status badges:** Confirmed = green, Cancelled = red, Scheduled = blue, Delayed = amber, Departed = teal, Arrived = gray.
- **Plain CSS only.** Use CSS files colocated with components (`Bookings.css` next to `Bookings.jsx`) or CSS Modules. No utility frameworks.

## Coding conventions

- ES modules everywhere (`"type": "module"` in both package.jsons).
- Async/await, no `.then` chains.
- Backend route handlers wrap async work in a `try/catch` and pass errors to `next(err)`; the central error middleware in `middleware/error.js` maps them to the standard error envelope.
- Validate request bodies with a lightweight schema lib (`zod` is fine). On failure, throw a `ValidationError` that the error middleware turns into a 400.
- Database column names are lowercase (no underscores in some, snake_case in others — match the actual Supabase schema). Map them to camelCase in API responses for the frontend.
- Frontend components are function components with hooks. No class components.
- One component per file. File name matches the default export.
- Don't introduce TypeScript, Tailwind, Next.js, Prisma, an ORM, or a state-management library. React's built-in state + Context is enough.

## How to run

```bash
# backend
cd backend
npm install
cp .env.example .env   # then fill in values
npm run dev            # nodemon src/index.js, port 4000

# frontend (in a second terminal)
cd frontend
npm install
cp .env.example .env   # then fill in values
npm run dev            # vite, port 5173
```

## Working style for Claude Code

- **Read the PDF first** for any task that touches a new table or form — column names, constraints, and report filters are all there.
- When adding a new resource, do it in this order: (1) backend route file, (2) wire it into `src/index.js`, (3) frontend `api/<resource>.js` module, (4) page/component that uses it.
- Don't scaffold every resource at once. Build one end-to-end vertical slice (e.g. Airports CRUD) and confirm it works before moving on.
- Ask before installing new dependencies beyond: `express`, `cors`, `dotenv`, `@supabase/supabase-js`, `zod`, `nodemon` (backend); `react`, `react-dom`, `react-router-dom`, `axios`, `@supabase/supabase-js` (frontend).
- If the spec and an existing file disagree, the spec wins — flag the mismatch and ask.
- Keep secrets out of code. If you spot a hardcoded key, stop and tell me.
