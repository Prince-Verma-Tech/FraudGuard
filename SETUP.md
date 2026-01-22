# Setup Instructions

## Fixed Issues
The project had **git merge conflicts** in `app/main.py` that have been resolved. The file is now ready to run.

## Prerequisites
- Python 3.8+
- PostgreSQL
- Redis
- Node.js 14+ (for frontend)

## Backend Setup

### 1. Install Python Dependencies
```bash
cd AI-Powered-Real-Time-Fraud-Detection-System-main
pip install -r requirements.txt
```

### 2. Create Environment File
Copy `.env.example` to `.env` and update with your actual credentials:
```bash
cp .env.example .env
```

Edit `.env` and set:
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string

### 3. Setup Database
```bash
# Create database and schema
psql -U postgres -d fraud_detection -f Database/schema.sql
```

### 4. Prepare Model Files
Ensure these files exist in the project root:
- `iso_forest_model.pkl` - Isolation Forest model
- `onehot_encoder.pkl` - One-hot encoder for categorical features

If you need to generate these models:
```bash
python model/train_model.py
```

### 5. Run Backend Server
```bash
python run.py
```
The API will be available at `http://localhost:8000`

## Frontend Setup

### 1. Install Frontend Dependencies
```bash
cd frontend
npm install
```

### 2. Start Frontend Development Server
```bash
npm start
```
The frontend will be available at `http://localhost:3000`

## API Endpoints

### Ingest Transaction
```bash
POST /transactions/ingest
Content-Type: application/json

{
  "account_id": "ACC001",
  "TransactionAmount": 150.50,
  "CustomerAge": 35,
  "TransactionDuration": 2.5,
  "LoginAttempts": 1,
  "AccountBalance": 5000.00,
  "user_transaction_count": 10.0,
  "user_avg_transaction_amount": 100.0,
  "deviation_from_user_avg": 50.50,
  "transaction_hour": 14,
  "transaction_day_of_week": 3,
  "TransactionType": "purchase",
  "Location": "New York",
  "Channel": "online",
  "CustomerOccupation": "engineer",
  "user_primary_location": "New York",
  "is_unusual_location": "no"
}
```

### Score Transaction
```bash
POST /transactions/score
Content-Type: application/json

{
  "account_id": "ACC001",
  "TransactionAmount": 150.50,
  "CustomerAge": 35,
  "TransactionDuration": 2.5,
  "LoginAttempts": 1,
  "AccountBalance": 5000.00,
  "user_transaction_count": 10.0,
  "user_avg_transaction_amount": 100.0,
  "deviation_from_user_avg": 50.50,
  "transaction_hour": 14,
  "transaction_day_of_week": 3,
  "TransactionType": "purchase",
  "Location": "New York",
  "Channel": "online",
  "CustomerOccupation": "engineer",
  "user_primary_location": "New York",
  "is_unusual_location": "no"
}
```

## Troubleshooting

### ModuleNotFoundError
- Make sure all dependencies from `requirements.txt` are installed
- Check Python version is 3.8 or higher

### Database Connection Error
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env` file
- Ensure database exists and schema is initialized

### Redis Connection Error
- Verify Redis is running
- Check `REDIS_URL` in `.env` file
- Default: `redis://localhost:6379`

### Missing Model Files
- Run `python model/train_model.py` to generate models
- Ensure files are in the project root directory
