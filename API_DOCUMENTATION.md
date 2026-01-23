# FraudGuard API Documentation

Complete documentation for the FraudGuard Fraud Detection System REST API.

## Base URL

```
Backend: http://localhost:8000
Frontend: http://localhost:3000
```

## Interactive API Documentation

FastAPI provides automatic interactive API documentation:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## Endpoints

### 1. Health Check

#### `GET /`

Basic health check endpoint that returns the status of all services.

**Response:**
```json
{
  "status": "healthy",
  "service": "Fraud Detection API",
  "database": "connected",
  "redis": "connected",
  "ml_model": "loaded"
}
```

**Example:**
```bash
curl http://localhost:8000/
```

---

### 2. Detailed Health Check

#### `GET /health`

Detailed health status of all system components.

**Response:**
```json
{
  "status": "ok",
  "database_connected": true,
  "redis_connected": true,
  "model_loaded": true,
  "encoder_loaded": true
}
```

**Example:**
```bash
curl http://localhost:8000/health
```

---

### 3. Score Transaction (Fraud Detection)

#### `POST /transactions/score`

Score a transaction for fraud using the ML model. This endpoint performs real-time fraud detection and stores the result in the database.

**Request Body:**
```json
{
  "account_id": "ACC123456",
  "TransactionAmount": 1500.50,
  "CustomerAge": 35,
  "TransactionDuration": 120.5,
  "LoginAttempts": 1,
  "AccountBalance": 5000.00,
  "user_transaction_count": 45.0,
  "user_avg_transaction_amount": 250.75,
  "deviation_from_user_avg": 1249.75,
  "transaction_hour": 14,
  "transaction_day_of_week": 3,
  "TransactionType": "Purchase",
  "Location": "New York",
  "Channel": "Online",
  "CustomerOccupation": "Engineer",
  "user_primary_location": "New York",
  "is_unusual_location": "No"
}
```

**Response:**
```json
{
  "anomaly_score": 0.234,
  "is_fraud": false
}
```

**Field Descriptions:**

| Field | Type | Description |
|-------|------|-------------|
| `account_id` | string | Unique account identifier |
| `TransactionAmount` | float | Transaction amount in dollars |
| `CustomerAge` | integer | Customer's age |
| `TransactionDuration` | float | Duration of transaction in seconds |
| `LoginAttempts` | integer | Number of login attempts before transaction |
| `AccountBalance` | float | Current account balance |
| `user_transaction_count` | float | Total number of user transactions |
| `user_avg_transaction_amount` | float | User's average transaction amount |
| `deviation_from_user_avg` | float | Deviation from user's average |
| `transaction_hour` | integer | Hour of day (0-23) |
| `transaction_day_of_week` | integer | Day of week (0=Monday, 6=Sunday) |
| `TransactionType` | string | Type: "Purchase", "Withdrawal", "Transfer", etc. |
| `Location` | string | Transaction location |
| `Channel` | string | Channel: "Online", "ATM", "Branch", "Mobile" |
| `CustomerOccupation` | string | Customer's occupation |
| `user_primary_location` | string | User's primary location |
| `is_unusual_location` | string | "Yes" or "No" |

**Example:**
```bash
curl -X POST http://localhost:8000/transactions/score \
  -H "Content-Type: application/json" \
  -d '{
    "account_id": "ACC123456",
    "TransactionAmount": 1500.50,
    "CustomerAge": 35,
    "TransactionDuration": 120.5,
    "LoginAttempts": 1,
    "AccountBalance": 5000.00,
    "user_transaction_count": 45.0,
    "user_avg_transaction_amount": 250.75,
    "deviation_from_user_avg": 1249.75,
    "transaction_hour": 14,
    "transaction_day_of_week": 3,
    "TransactionType": "Purchase",
    "Location": "New York",
    "Channel": "Online",
    "CustomerOccupation": "Engineer",
    "user_primary_location": "New York",
    "is_unusual_location": "No"
  }'
```

---

### 4. Ingest Transaction

#### `POST /transactions/ingest`

Ingest a transaction into the database without scoring. Useful for batch processing or when you want to score later.

**Request Body:** Same as `/transactions/score`

**Response:**
```json
{
  "message": "Transaction ingested successfully",
  "data": { /* transaction data */ }
}
```

**Example:**
```bash
curl -X POST http://localhost:8000/transactions/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "account_id": "ACC123456",
    "TransactionAmount": 1500.50,
    ...
  }'
```

---

### 5. Get Transaction History

#### `GET /transactions/history?limit=50`

Retrieve recent transactions from the database. Used by the dashboard to display transaction history.

**Query Parameters:**
- `limit` (optional): Number of transactions to return (default: 50)

**Response:**
```json
[
  {
    "id": 1,
    "transaction_id": 1,
    "account_id": "ACC123456",
    "amount": 1500.50,
    "location": "New York",
    "event_time": "2026-01-23T10:30:00",
    "is_fraud": false,
    "fraud_probability": 0.234
  },
  ...
]
```

**Example:**
```bash
# Get last 50 transactions
curl http://localhost:8000/transactions/history

# Get last 100 transactions
curl http://localhost:8000/transactions/history?limit=100
```

---

### 6. WebSocket - Real-time Alerts

#### `WS /ws/alerts`

WebSocket endpoint for receiving real-time fraud alerts.

**Connection:**
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/alerts');

ws.onmessage = (event) => {
  const alert = JSON.parse(event.data);
  console.log('Fraud alert:', alert);
};
```

**Example (Python):**
```python
import websocket

def on_message(ws, message):
    print(f"Alert received: {message}")

ws = websocket.WebSocketApp("ws://localhost:8000/ws/alerts",
                           on_message=on_message)
ws.run_forever()
```

---

## Error Responses

All endpoints return standard HTTP error codes:

### 400 Bad Request
```json
{
  "detail": "Invalid request format"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Scoring error: <error message>"
}
```

### 503 Service Unavailable
```json
{
  "detail": "Database not configured"
}
```

---

## Testing the API

### Using Swagger UI (Recommended)

1. Open http://localhost:8000/docs in your browser
2. Click on any endpoint to expand it
3. Click "Try it out"
4. Fill in the request body
5. Click "Execute"
6. View the response

### Using curl

See the examples above for each endpoint.

### Using Python

```python
import requests

# Health check
response = requests.get('http://localhost:8000/health')
print(response.json())

# Score a transaction
transaction = {
    "account_id": "ACC123456",
    "TransactionAmount": 1500.50,
    "CustomerAge": 35,
    "TransactionDuration": 120.5,
    "LoginAttempts": 1,
    "AccountBalance": 5000.00,
    "user_transaction_count": 45.0,
    "user_avg_transaction_amount": 250.75,
    "deviation_from_user_avg": 1249.75,
    "transaction_hour": 14,
    "transaction_day_of_week": 3,
    "TransactionType": "Purchase",
    "Location": "New York",
    "Channel": "Online",
    "CustomerOccupation": "Engineer",
    "user_primary_location": "New York",
    "is_unusual_location": "No"
}

response = requests.post(
    'http://localhost:8000/transactions/score',
    json=transaction
)
print(response.json())
```

### Using JavaScript/Fetch

```javascript
// Score a transaction
const transaction = {
  account_id: "ACC123456",
  TransactionAmount: 1500.50,
  CustomerAge: 35,
  TransactionDuration: 120.5,
  LoginAttempts: 1,
  AccountBalance: 5000.00,
  user_transaction_count: 45.0,
  user_avg_transaction_amount: 250.75,
  deviation_from_user_avg: 1249.75,
  transaction_hour: 14,
  transaction_day_of_week: 3,
  TransactionType: "Purchase",
  Location: "New York",
  Channel: "Online",
  CustomerOccupation: "Engineer",
  user_primary_location: "New York",
  is_unusual_location: "No"
};

fetch('http://localhost:8000/transactions/score', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(transaction)
})
  .then(response => response.json())
  .then(data => console.log(data));
```

---

## Sample Test Transaction

Save this as `test_transaction.json`:

```json
{
  "account_id": "TEST_ACC_001",
  "TransactionAmount": 2500.00,
  "CustomerAge": 42,
  "TransactionDuration": 180.0,
  "LoginAttempts": 1,
  "AccountBalance": 10000.00,
  "user_transaction_count": 120.0,
  "user_avg_transaction_amount": 350.00,
  "deviation_from_user_avg": 2150.00,
  "transaction_hour": 2,
  "transaction_day_of_week": 6,
  "TransactionType": "Withdrawal",
  "Location": "Unknown",
  "Channel": "ATM",
  "CustomerOccupation": "Student",
  "user_primary_location": "Boston",
  "is_unusual_location": "Yes"
}
```

This transaction has several fraud indicators:
- Large deviation from average
- Unusual time (2 AM)
- Weekend transaction
- Unusual location
- ATM withdrawal at odd hours

Test it:
```bash
curl -X POST http://localhost:8000/transactions/score \
  -H "Content-Type: application/json" \
  -d @test_transaction.json
```

---

## Notes

- The ML model uses Isolation Forest algorithm for anomaly detection
- Anomaly scores closer to 1.0 indicate higher fraud probability
- Transactions are automatically stored in PostgreSQL when database is connected
- Redis is used for caching and real-time alerts
- All endpoints support CORS for frontend integration
