🎯 Event Announcement System
AWS Serverless Project (SNS + Lambda + API Gateway + S3)

The Event Announcement System is a fully serverless web application built on AWS that allows users to:

Subscribe for event updates via email

Create new events

Automatically send event announcements to all confirmed subscribers

It demonstrates real-world AWS integration across multiple services (SNS, S3, Lambda, API Gateway, CloudWatch), making it an ideal portfolio project for a Cloud Engineer or Solutions Architect.


🧩 Core Features

✅ Email Subscriptions (SNS) – Users can sign up via the frontend form and confirm their email.
✅ Event Creation (Lambda + S3) – Admins can create new events that automatically update the events.json file in S3.
✅ Automatic Notifications – SNS instantly sends event notifications to all confirmed subscribers.
✅ Dynamic Event Display – Frontend fetches events live from the S3 bucket via a Lambda API.
✅ Serverless & Scalable – No EC2 or backend servers; the entire app runs on managed AWS services.



## 📸 Screenshots

### 🏗️ Architecture
![Architecture Diagram](./infra-notes/architecture.png)

### ⚙️ Lambda Functions
![Lambda Overview](./screenshots/Lambda%20functions.png)

### 🌐 API Gateway Routes
![API Gateway Routes](./screenshots/API%20Gateway%20Routes.png)

### 📬 SNS Subscriptions
![SNS Dashboard](./screenshots/SNS%20Subscription.png)

### 🗂️ S3 Website Hosting
![S3 Bucket Hosting](./screenshots/S3%20Event%20Announcements.png)

### 💻 Live Web App
![Frontend UI](./screenshots/Event%20Announcement%20Live%20Website.png)
![Event Created](./screenshots/event-created.png)
![Email Notification](./screenshots/email-notification.png)



┌───────────────────────────┐
│        Frontend (S3)      │
│  index.html / app.js /    │
│  styles.css               │
└─────────────┬─────────────┘
              │
              ▼
      Amazon API Gateway
  ┌────────────┼────────────┐
  │             │            │
  ▼             ▼            ▼
Subscription  EventReg.   GetEvents
 Lambda        Lambda       Lambda
  │             │            │
  ▼             ▼            ▼
Amazon SNS → Sends email     │
Amazon S3 ← Stores events.json│


event-announcement-system/
├─ frontend/
│  ├─ index.html
│  ├─ styles.css
│  └─ app.js
├─ lambda/
│  ├─ SubscriptionLambda.mjs
│  ├─ EventRegistrationLambda.mjs
│  └─ GetEventsLambda.mjs
├─ infra-notes/
│  ├─ architecture-overview.md
│  ├─ api-routes.md
│  └─ lambda-policies.json
└─ README.md



---

## 🌐 API Endpoints

| Method | Endpoint | Lambda | Description |
|--------|-----------|---------|--------------|
| `POST` | `/subscribe` | SubscriptionLambda | Adds a user to SNS topic for updates |
| `POST` | `/create-event` | EventRegistrationLambda | Creates a new event & notifies users |
| `GET` | `/events` | GetEventsLambda | Fetches the list of all events |

---

## 🔑 Environment Variables

| Function | Key | Example Value |
|-----------|-----|----------------|
| **SubscriptionLambda** | `SNS_TOPIC_ARN` | `arn:aws:sns:us-east-1:057282763805:event-announcements` |
| **EventRegistrationLambda** | `BUCKET_NAME` | `event-announce-system` |
|  | `EVENTS_KEY` | `events.json` |
|  | `SNS_TOPIC_ARN` | `arn:aws:sns:us-east-1:057282763805:event-announcements` |
| **GetEventsLambda** | `BUCKET_NAME` | `event-announce-system` |
|  | `EVENTS_KEY` | `events.json` |

---

## 🚀 Deployment Guide

### 1️⃣ Create AWS Resources
- **S3 Bucket:** `event-announce-system`
  - Enable *Static Website Hosting*
  - Upload `frontend/` files
- **SNS Topic:** `event-announcements`
  - Note its ARN  
  - Confirm subscription via email when first subscribing

### 2️⃣ Create Lambda Functions
- `SubscriptionLambda` – handles `/subscribe`  
- `EventRegistrationLambda` – handles `/create-event`  
- `GetEventsLambda` – handles `/events`

Attach permissions from `infra-notes/lambda-policies.json`.

### 3️⃣ Create API Gateway Routes
| Route | Method | Lambda Integration |
|--------|--------|--------------------|
| `/subscribe` | POST | SubscriptionLambda |
| `/create-event` | POST | EventRegistrationLambda |
| `/events` | GET | GetEventsLambda |

Enable **CORS** for all routes.  
Deploy stage as `$default`.

### 4️⃣ Update Frontend
In `frontend/app.js`, update API URLs:
```js
const API_BASE_URL = "https://<your-api-id>.execute-api.us-east-1.amazonaws.com";
