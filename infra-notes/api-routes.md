# 🌐 API Routes – Event Announcement System

## 1️⃣ POST `/subscribe`
### Purpose
Register a new email to receive event notifications via SNS.

### Lambda
`SubscriptionLambda`

### Request Body
```json
{
  "email": "user@example.com"
}
