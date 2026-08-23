# Last-Mile Delivery Tracker

A beginner-friendly MVP for a last-mile delivery system built with Node.js, Express, MongoDB, Mongoose, EJS, Bootstrap, JWT, bcrypt and Nodemailer.

## Project overview

This app helps a delivery business manage:

- customer registration and login
- delivery order creation
- rate calculation based on zone and order type
- agent assignment
- delivery status updates and tracking history
- failed delivery and rescheduling flow
- admin controls for users, zones and rates
- email notifications for order updates

## Features

- Customer, agent and admin roles
- Zone-based pricing and logic
- Price preview before order confirmation
- Tracking event history stored without overwriting previous updates
- Agent auto-assignment using availability and pickup-zone matching
- Basic CRUD for zones, rate cards and agents
- Simple EJS screens for login, dashboard and order operations
- Seed script with demo credentials

## Tech stack

- Backend: Node.js + Express.js
- Database: MongoDB + Mongoose
- Frontend: EJS + Bootstrap
- Auth: JWT + bcryptjs
- Email: Nodemailer
- Env config: dotenv

## Folder structure

```text
project/
├── app.js
├── server.js
├── package.json
├── .env.example
├── README.md
├── SYSTEM_DESIGN.md
├── config/
│   └── db.js
├── controllers/
│   ├── adminController.js
│   ├── agentController.js
│   ├── authController.js
│   ├── orderController.js
│   ├── rateController.js
│   ├── viewController.js
│   └── zoneController.js
├── middleware/
│   └── auth.js
├── models/
│   ├── Notification.js
│   ├── Order.js
│   ├── RateCard.js
│   ├── TrackingEvent.js
│   ├── User.js
│   └── Zone.js
├── routes/
│   ├── adminRoutes.js
│   ├── agentRoutes.js
│   ├── authRoutes.js
│   ├── orderRoutes.js
│   ├── rateRoutes.js
│   ├── viewRoutes.js
│   └── zoneRoutes.js
├── scripts/
│   ├── seed.js
│   └── start-memory-db.js
├── services/
│   ├── agentAssignment.js
│   └── rateCalculator.js
├── utils/
│   ├── dbState.js
│   └── email.js
├── views/
│   ├── admin-agents.ejs
│   ├── admin-dashboard.ejs
│   ├── admin-orders.ejs
│   ├── admin-rates.ejs
│   ├── admin-zones.ejs
│   ├── agent-dashboard.ejs
│   ├── create-order.ejs
│   ├── dashboard.ejs
│   ├── login.ejs
│   ├── order-detail.ejs
│   ├── orders.ejs
│   ├── register.ejs
│   ├── reschedule.ejs
│   ├── tracking.ejs
│   └── partials/
│       ├── footer.ejs
│       └── header.ejs
└── public/
```

## Installation

```bash
npm install
```

## MongoDB setup

This project supports:

- a real MongoDB connection via `MONGO_URI` in `.env`
- a local in-memory MongoDB fallback for easy development without external setup

For a production or local real database, set:

```env
MONGO_URI=mongodb://127.0.0.1:27017/last-mile-delivery
```

## Environment variables

Copy `.env.example` to `.env` and fill values:

```env
PORT=3000
MONGO_URI=
JWT_SECRET=replace-with-strong-secret
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
```

If email is not configured, the app logs email messages instead of crashing.

## How to run locally

```bash
npm run seed
npm run dev
```

Then open:

- http://localhost:3000/login

Production start:

```bash
npm start
```

## How to seed the database

```bash
npm run seed
```

This creates:

- admin account
- customer account
- 3 demo agents
- 3 demo zones
- B2B and B2C rate cards
- sample order and tracking records

## Demo credentials

DEVELOPMENT / DEMO CREDENTIALS

- Admin: `admin@demo.com` / `admin123`
- Customer: `customer@demo.com` / `customer123`
- Agent 1: `agent1@demo.com` / `agent123`
- Agent 2: `agent2@demo.com` / `agent123`
- Agent 3: `agent3@demo.com` / `agent123`

## API documentation

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Orders

- `POST /api/orders/calculate-price`
- `POST /api/orders`
- `GET /api/orders`
- `GET /api/orders/:id`
- `PUT /api/orders/:id/status`
- `POST /api/orders/:id/assign`
- `POST /api/orders/:id/auto-assign`
- `POST /api/orders/:id/reschedule`

### Zones

- `POST /api/zones`
- `GET /api/zones`
- `PUT /api/zones/:id`
- `DELETE /api/zones/:id`

### Rates

- `POST /api/rates`
- `GET /api/rates`
- `PUT /api/rates/:id`

### Agents

- `GET /api/agents`
- `PUT /api/agents/:id/availability`
- `POST /api/agents/:id/assign`

### Admin

- `GET /api/admin/orders`
- `GET /api/admin/orders?status=FAILED`
- `GET /api/admin/orders?zone=ZONE_ID`
- `GET /api/admin/orders?agent=AGENT_ID`

## Database schema explanation

- `User`: account data for customer, agent and admin
- `Zone`: zone name and area/pincode list
- `RateCard`: B2B/B2C pricing and COD surcharge
- `Order`: order details, dimensions, price, pickup/drop zone, status and assignment
- `TrackingEvent`: immutable status timeline for each order
- `Notification`: customer updates and alerts

## Rate calculation explanation

The price engine calculates:

- volumetric weight = (length * breadth * height) / 5000
- chargeable weight = max(actual weight, volumetric weight)
- zone type = INTRA if pickup and drop zone match, otherwise INTER
- rate = B2B/B2C and intra/inter rate from MongoDB
- base charge = chargeable weight * rate
- COD surcharge = configured surcharge if payment type is COD
- total charge = base charge + COD surcharge

## Zone detection explanation

Each zone stores a list of pincodes. When an order is created, the app checks:

- pickup pincode vs configured zone list
- drop pincode vs configured zone list
- if both match same zone => INTRA
- otherwise => INTER

## Agent assignment explanation

The app prefers:

1. available agents
2. agents in the same pickup zone as the order
3. least busy agents via active assigned order count

## Failed delivery / rescheduling

When an order is marked FAILED:

- status updates to FAILED
- a tracking event is stored
- a notification is created for the customer
- customer can request reschedule

Rescheduling stores a new delivery date and creates a new tracking note without removing the original FAILED event.

## Email configuration

For real email sending, provide credentials in `.env`:

- `EMAIL_HOST`
- `EMAIL_PORT`
- `EMAIL_USER`
- `EMAIL_PASS`

If values are missing, the app logs notifications to the terminal instead of failing.

## Deployment instructions

1. Set production environment variables in Render or Railway.
2. Use a managed MongoDB service or set a valid `MONGO_URI`.
3. Run `npm install` and `npm run seed` once.
4. Start the app with `npm start`.

## Important simplifications

This MVP intentionally keeps the solution straightforward and beginner-readable. It skips advanced geocoding, GPS tracking and complex queueing systems. The current implementation focuses on working backend logic, simple EJS screens and a clear demo flow.
