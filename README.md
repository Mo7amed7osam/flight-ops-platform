# Flight Ops Platform (React Native + Node + MongoDB)

Role-based operations app with three user types:

- `TRC`: creates flights, submits service requests, repeats with limits, cancels pending, sends complaints.
- `Service Provider`: receives requests, acknowledges, updates progress, responds to complaints.
- `Supervisor`: sees scoped requests by level (location/function/company/global), monitors reports.

## Architecture

- `backend/`: Express + MongoDB + Socket.IO API
- `mobile/`: Expo React Native app (TypeScript)

## Backend Features Implemented

- JWT auth and role guards
- TRC ownership isolation for flights (`TRC` only sees own flights)
- Service request safeguards:
  - max open requests per TRC to reduce overload
  - repeat limit of `4`
  - minimum `5 minutes` between repeat attempts
  - only pending requests can be cancelled
- Provider workflow:
  - queue view
  - acknowledge request
  - update statuses (`RECEIVED`, `IN_PROGRESS`, `ON_SITE`, `COMPLETED`)
  - complaint response
- Supervisor:
  - scoped request visibility
  - performance reports (`completion`, `on-time`, `delayed`, `complaints`, by function)
- Aircraft lookup (Cairo base)
- Real-time notifications/events with Socket.IO
- Flight tracker adapter interface for future FlightRadar integration

## Run Backend

1. Start MongoDB (local or Docker):

```bash
cd flight-ops-platform
docker compose up -d
```

2. Configure backend env:

```bash
cd backend
cp .env.example .env
```

3. Install and run backend:

```bash
npm install
npm run dev
```

4. Optional: seed Cairo aircraft baseline (requires supervisor auth token)

`POST /api/common/aircraft/seed`

## Run Mobile App

1. Install dependencies:

```bash
cd mobile
npm install
```

2. Start Expo:

```bash
npm run start
```

Use `Create a new account` on the login screen to register through `POST /api/auth/register`.
Use `Settings` tab in the mobile app to switch language between English and Arabic.

3. API host note:

- App uses Expo host auto-detection in development, so iOS/Android devices can reach your Mac API on the same Wi-Fi.
- Optional explicit override (recommended): create `mobile/.env` from `mobile/.env.example` and set:
  - `EXPO_PUBLIC_API_BASE_URL=http://<your-lan-ip>:4000/api`
  - `EXPO_PUBLIC_SOCKET_URL=http://<your-lan-ip>:4000`

## Key API Endpoints

- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- TRC flights: `POST /api/flights`, `GET /api/flights`
- TRC requests: `GET /api/requests`, `POST /api/requests`, `POST /api/requests/:id/repeat`, `PATCH /api/requests/:id/cancel`
- Complaints: `POST /api/requests/complaints`
- Provider: `GET /api/provider/queue`, `PATCH /api/provider/requests/:id/acknowledge`, `PATCH /api/provider/requests/:id/status`
- Supervisor: `GET /api/supervisor/requests`, `GET /api/supervisor/reports/performance`
- Common: `GET /api/common/aircraft?code=...`, `GET /api/common/notifications`

## UI/UX Notes

- Minimal glass-like cards and rounded surfaces
- Role-based color accents
- Dark mode toggle in every dashboard
- Compact, consistent controls with clear button states
- Real-time refresh support for queue/request/notification flows
