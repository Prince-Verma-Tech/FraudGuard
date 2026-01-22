# Database Connection Module
# This module provides database operations for the fraud detection system

import os
import psycopg2
from psycopg2.extras import RealDictCursor
import redis
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database configuration
DATABASE_URL = os.getenv("DATABASE_URL")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

# Database connection (lazy initialization)
_conn = None

def get_db_connection():
    """Get or create database connection."""
    global _conn
    if _conn is None:
        if not DATABASE_URL:
            raise RuntimeError("DATABASE_URL environment variable is not set")
        try:
            _conn = psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)
            _conn.autocommit = True
        except psycopg2.OperationalError as e:
            raise RuntimeError(f"Failed to connect to the database: {e}")
    return _conn

# Redis client (lazy initialization)
_redis_client = None

def get_redis_client():
    """Get or create Redis client."""
    global _redis_client
    if _redis_client is None:
        try:
            _redis_client = redis.StrictRedis.from_url(REDIS_URL)
            _redis_client.ping()  # Test connection
        except Exception as e:
            print(f"Warning: Could not connect to Redis: {e}")
            return None
    return _redis_client


def insert_transaction(tx):
    """Insert a transaction into the database."""
    conn = get_db_connection()
    with conn.cursor() as cur:
        cur.execute(
            """INSERT INTO transactions
               (transaction_id, account_id, features, score, is_fraud, event_time)
               VALUES (%s,%s,%s,%s,%s,%s)""",
            (tx["id"], tx["account"], tx["features"], tx["score"], tx["is_fraud"], tx["time"])
        )


def insert_alert(tx_id, score=None):
    """Insert an alert into the database and push to Redis."""
    conn = get_db_connection()
    with conn.cursor() as cur:
        cur.execute(
            """INSERT INTO alerts (transaction_id, alert_type, created_at)
               VALUES (%s, %s, NOW())""",
            (tx_id, "HIGH_RISK")
        )
    
    # Push alert to Redis for WebSocket notifications
    redis_client = get_redis_client()
    if redis_client and score is not None:
        redis_client.xadd("alerts", {"transaction_id": str(tx_id), "score": str(score)})