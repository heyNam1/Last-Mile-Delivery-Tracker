# System Design

This project follows a simple full-stack structure: Express handles the API, Mongoose manages the database layer, and EJS renders basic pages. The goal is to keep the code easy to understand while still covering the main delivery workflow.

## Rate calculation engine

The rate logic lives in `services/rateCalculator.js` so controllers stay clean. When an order is created or priced, the system calculates volumetric weight using the standard formula `(length * breadth * height) / 5000`. It then compares this number with actual weight and picks the higher value as the chargeable weight.

The app reads the rate card from MongoDB. A `RateCard` document stores the B2B and B2C pricing for both intra-zone and inter-zone movement, along with the COD surcharge. The selected rate is then multiplied by the chargeable weight to compute the base charge. COD surcharge is added only when the payment type is `COD`.

This design keeps the price logic testable and easy to update without touching the controller code.

## Zone detection

Each zone contains a list of pincodes. When an order is created, the app finds the zone that contains the pickup pincode and the zone that contains the drop pincode. If both belong to the same zone, the order is marked `INTRA`; otherwise it is `INTER`.

This keeps zone detection simple and avoids heavy geocoding or map APIs. It is enough for an MVP while still matching the assignment and pricing logic.

## Auto-assignment logic

The `services/agentAssignment.js` module handles agent selection. The logic focuses on three priorities:

1. available agents only
2. agents in the pickup zone first
3. the least busy agent among the eligible candidates

This is intentionally simple and deterministic, which makes it easy for a beginner to understand and extend later. The service can be replaced with a more advanced distance-based model without changing the whole project structure.

## Agent availability

Each agent includes `availability` (`AVAILABLE` or `UNAVAILABLE`). Admins or agents can update availability through the API. This data is directly checked during auto-assignment. If no eligible agents are available in the pickup zone, the app returns a simple failure message instead of trying to over-engineer a fallback system.

## Tracking history

Every status change creates a `TrackingEvent` document rather than overwriting the existing order status. This preserves a full event log such as CREATED, PICKED_UP, IN_TRANSIT, OUT_FOR_DELIVERY, and FAILED. The current order status is kept in the `Order` document, but the timeline itself lives in separate records.

This prevents losing the historical chain of events and allows customer-facing tracking pages to show the order journey clearly.

## Failed delivery / rescheduling

The failed delivery flow is intentionally straightforward. When an agent marks an order as `FAILED`, the app:

- updates the order status
- creates a tracking event
- creates a notification for the customer
- allows the customer to request a new delivery date

When rescheduling happens, the app stores the new date, resets the order to a new cycle, and records a tracking note. The old FAILED event remains, so the history still reflects the original failure and the reschedule attempt.

## Database design

The data model keeps relationships readable and simple:

- `User`: customer, agent or admin records
- `Zone`: zone title and list of pincode areas
- `RateCard`: B2B/B2C pricing and COD surcharge settings
- `Order`: all order data, pricing values and current status
- `TrackingEvent`: immutable timeline records
- `Notification`: customer-facing updates and reminders

This structure keeps the schema easy to follow while still matching a realistic delivery platform.

## Notification architecture

Notifications are built around a simple pattern: status changes call a helper that creates a `Notification` database record and then sends an email when credentials exist. If email credentials are missing, the app logs the message to the terminal instead of crashing.

This keeps the app safe for development while still supporting email delivery in production.
