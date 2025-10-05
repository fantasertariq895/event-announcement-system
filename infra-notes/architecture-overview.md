# 🏗️ Architecture Overview – Event Announcement System

## 🎯 Objective
A serverless web application that allows users to:
- Subscribe to event notifications (via email using Amazon SNS)
- Create new events (stored in S3 and announced through SNS)
- View upcoming events (fetched dynamically from S3)

---

## ⚙️ AWS Services Used

| Service | Purpose |
|----------|----------|
| **Amazon S3** | Hosts the static website (HTML/CSS/JS) and stores `events.json` file containing all event data |
| **Amazon API Gateway** | Provides REST endpoints (`/subscribe`, `/create-event`, `/events`) to connect the frontend with backend Lambdas |
| **AWS Lambda** | Serverless compute backend — handles subscriptions, event creation, and fetching event data |
| **Amazon SNS (Simple Notification Service)** | Sends subscription confirmation emails and event announcements to subscribers |
| **CloudWatch** | Monitors and logs Lambda execution details |

---

## 🔄 Data Flow

1. **Frontend (S3 Website Hosting)**  
   Users open the hosted static site and interact via forms.

2. **API Gateway Integration**  
   - `/subscribe` → triggers `SubscriptionLambda`
   - `/create-event` → triggers `EventRegistrationLambda`
   - `/events` → triggers `GetEventsLambda`

3. **Lambdas**
   - **SubscriptionLambda:**  
     Adds a new email to SNS topic for event notifications.
   - **EventRegistrationLambda:**  
     Adds a new event to `events.json` in S3 and publishes SNS notifications.
   - **GetEventsLambda:**  
     Fetches all existing events from `events.json` for display.

4. **SNS Topic**
   - `event-announcements`  
     - Sends “Confirm Subscription” email for first-time subscribers.  
     - Sends event notifications for each new event.

---

## 🧩 Deployment Flow

1. **Create SNS topic** → `event-announcements`
2. **Create S3 bucket** → `event-announce-system`
3. **Upload frontend files** → enable static website hosting
4. **Create three Lambda functions**:
   - `SubscriptionLambda`
   - `EventRegistrationLambda`
   - `GetEventsLambda`
5. **Attach permissions and environment variables**
6. **Create API Gateway routes**:
   - `POST /subscribe`
   - `POST /create-event`
   - `GET /events`
7. **Deploy API Gateway and update frontend JS URLs**

---

## 🧠 Environment Variables Summary

| Lambda Function | Key | Value Example |
|-----------------|-----|----------------|
| `SubscriptionLambda` | `SNS_TOPIC_ARN` | `arn:aws:sns:us-east-1:057282763805:event-announcements` |
| `EventRegistrationLambda` | `BUCKET_NAME`, `EVENTS_KEY`, `SNS_TOPIC_ARN` | `event-announce-system`, `events.json`, `arn:aws:sns:us-east-1:057282763805:event-announcements` |
| `GetEventsLambda` | `BUCKET_NAME`, `EVENTS_KEY` | `event-announce-system`, `events.json` |

---

## 🧾 Logs and Monitoring

- **CloudWatch Logs** automatically capture:
  - Success/failure of Lambda executions
  - Event body and SNS responses
- **CloudWatch Metrics** monitor Lambda duration, errors, and invocations

---

## ✅ Testing Checklist

| Test | Expected Result |
|------|-----------------|
| Subscribing to email | SNS “Confirm Subscription” email received |
| Creating a new event | New event appended to `events.json` |
| Confirmed subscribers | Receive event announcement email |
| Fetching events | Event list returned successfully via `/events` API |

---
