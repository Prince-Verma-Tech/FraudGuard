from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import numpy as np
import joblib
from dotenv import load_dotenv
import os
import psycopg2
from psycopg2.extras import RealDictCursor
import redis
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Initialize FastAPI app
app = FastAPI(
    title="AI-Powered Fraud Detection System",
    description="Real-time fraud detection API using Isolation Forest ML model",
    version="1.0.0"
)

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # You may restrict it to ["http://localhost:3000"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Load Isolation Forest model and encoder with proper path handling
try:
    model_path = os.path.join(BASE_DIR, 'models', 'iso_forest_model.pkl')
    encoder_path = os.path.join(BASE_DIR, 'models', 'onehot_encoder.pkl')
    iso_forest = joblib.load(model_path)
    encoder = joblib.load(encoder_path)
    print(f"Successfully loaded ML models from {BASE_DIR}")
except Exception as e:
    print(f"Warning: Could not load ML models: {e}")
    iso_forest = None
    encoder = None

# Initialize database connection (optional - graceful handling if not available)
conn = None
try:
    if DATABASE_URL:
        conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
        print("Successfully connected to PostgreSQL database")
except Exception as e:
    print(f"Warning: Could not connect to database: {e}")
    print("Database features will be disabled. Scoring will still work.")

# Initialize Redis client (optional - graceful handling if not available)
redis_client = None
try:
    if REDIS_URL:
        redis_client = redis.StrictRedis.from_url(REDIS_URL)
        redis_client.ping()  # Test connection
        print("Successfully connected to Redis")
except Exception as e:
    print(f"Warning: Could not connect to Redis: {e}")
    print("Redis caching will be disabled.")

# Input schema
class Transaction(BaseModel):
    account_id: str
    TransactionAmount: float
    CustomerAge: int
    TransactionDuration: float
    LoginAttempts: int
    AccountBalance: float
    user_transaction_count: float
    user_avg_transaction_amount: float
    deviation_from_user_avg: float
    transaction_hour: int
    transaction_day_of_week: int
    TransactionType: str
    Location: str
    Channel: str
    CustomerOccupation: str
    user_primary_location: str
    is_unusual_location: str


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "Fraud Detection API",
        "database": "connected" if conn else "not configured",
        "redis": "connected" if redis_client else "not configured",
        "ml_model": "loaded" if iso_forest else "not loaded"
    }


@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "ok",
        "database_connected": conn is not None,
        "redis_connected": redis_client is not None,
        "model_loaded": iso_forest is not None,
        "encoder_loaded": encoder is not None
    }


# Ingest API
@app.post("/transactions/ingest")
async def ingest_transaction(transaction: Transaction):
    if not conn:
        raise HTTPException(status_code=503, detail="Database not configured")
    
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO transactions (
                    account_id, amount, location, event_time, is_fraud, fraud_probability,
                    user_transaction_count, user_avg_transaction_amount, deviation_from_user_avg,
                    transaction_hour, transaction_day_of_week, transaction_type, channel,
                    customer_age, customer_occupation, login_attempts, account_balance,
                    user_primary_location, is_unusual_location
                )
                VALUES (%s, %s, %s, NOW(), NULL, NULL, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    str(transaction.account_id),
                    float(transaction.TransactionAmount),
                    str(transaction.Location),
                    float(transaction.user_transaction_count),
                    float(transaction.user_avg_transaction_amount),
                    float(transaction.deviation_from_user_avg),
                    int(transaction.transaction_hour),
                    int(transaction.transaction_day_of_week),
                    str(transaction.TransactionType),
                    str(transaction.Channel),
                    int(transaction.CustomerAge),
                    str(transaction.CustomerOccupation),
                    int(transaction.LoginAttempts),
                    float(transaction.AccountBalance),
                    str(transaction.user_primary_location),
                    str(transaction.is_unusual_location),
                ),
            )
        conn.commit()
        return {"message": "Transaction ingested successfully", "data": transaction.model_dump()}

    except Exception as e:
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")


# Scoring API
@app.post("/transactions/score")
async def score_transaction(transaction: Transaction):
    if not iso_forest or not encoder:
        raise HTTPException(status_code=503, detail="ML models not loaded")
    
    try:
        numeric_features = np.array([
            transaction.TransactionAmount,
            transaction.CustomerAge,
            transaction.TransactionDuration,
            transaction.LoginAttempts,
            transaction.AccountBalance,
            transaction.user_transaction_count,
            transaction.user_avg_transaction_amount,
            transaction.deviation_from_user_avg,
            transaction.transaction_hour,
            transaction.transaction_day_of_week,
        ]).reshape(1, -1)

        categorical_features = encoder.transform([[  
            transaction.TransactionType,
            transaction.Location,
            transaction.Channel,
            transaction.CustomerOccupation,
            transaction.user_primary_location,
            transaction.is_unusual_location,
        ]])

        features = np.hstack((numeric_features, categorical_features)).astype(np.float32)

        anomaly_score = float(-iso_forest.decision_function(features)[0])
        is_fraud = bool(iso_forest.predict(features)[0] == -1)

        # Store in database if available
        if conn:
            try:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO transactions (
                            account_id, amount, location, event_time, is_fraud, fraud_probability,
                            user_transaction_count, user_avg_transaction_amount, deviation_from_user_avg,
                            transaction_hour, transaction_day_of_week, transaction_type, channel,
                            customer_age, customer_occupation, login_attempts, account_balance,
                            user_primary_location, is_unusual_location
                        )
                        VALUES (%s, %s, %s, NOW(), %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        """,
                        (
                            str(transaction.account_id),
                            float(transaction.TransactionAmount),
                            str(transaction.Location),
                            is_fraud,
                            anomaly_score,
                            float(transaction.user_transaction_count),
                            float(transaction.user_avg_transaction_amount),
                            float(transaction.deviation_from_user_avg),
                            int(transaction.transaction_hour),
                            int(transaction.transaction_day_of_week),
                            str(transaction.TransactionType),
                            str(transaction.Channel),
                            int(transaction.CustomerAge),
                            str(transaction.CustomerOccupation),
                            int(transaction.LoginAttempts),
                            float(transaction.AccountBalance),
                            str(transaction.user_primary_location),
                            str(transaction.is_unusual_location),
                        ),
                    )
                conn.commit()
            except Exception as db_error:
                conn.rollback()
                print(f"Warning: Could not save to database: {db_error}")

        return {"anomaly_score": anomaly_score, "is_fraud": is_fraud}

    except Exception as e:
        if conn:
            conn.rollback()
        raise HTTPException(status_code=500, detail=f"Scoring error: {str(e)}")


# History API - Get recent transactions for dashboard
@app.get("/transactions/history")
async def get_transaction_history(limit: int = 50):
    """Get recent transactions for the dashboard"""
    if not conn:
        # Return empty list if database is not configured
        return []
    
    try:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT 
                    transaction_id as id,
                    account_id,
                    amount,
                    location,
                    event_time,
                    is_fraud,
                    fraud_probability
                FROM transactions 
                ORDER BY event_time DESC 
                LIMIT %s
                """,
                (limit,)
            )
            transactions = cur.fetchall()
            
            # Convert to list of dicts for JSON serialization
            result = []
            for tx in transactions:
                result.append({
                    "id": tx["id"],
                    "transaction_id": tx["id"],
                    "account_id": tx["account_id"],
                    "amount": float(tx["amount"]) if tx["amount"] else 0,
                    "location": tx["location"],
                    "event_time": tx["event_time"].isoformat() if tx["event_time"] else None,
                    "is_fraud": tx["is_fraud"],
                    "fraud_probability": float(tx["fraud_probability"]) if tx["fraud_probability"] else None
                })
            return result
            
    except Exception as e:
        print(f"Error fetching history: {e}")
        return []
