-- Database schema for Fraud Detection System

-- Drop tables if they exist (for fresh setup)
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;

-- Transactions table with all required columns
CREATE TABLE transactions (
    transaction_id SERIAL PRIMARY KEY,
    account_id VARCHAR(255) NOT NULL,
    amount NUMERIC NOT NULL,
    location VARCHAR(255),
    event_time TIMESTAMP NOT NULL DEFAULT NOW(),
    is_fraud BOOLEAN,
    fraud_probability NUMERIC,
    
    -- Additional features used by the ML model
    user_transaction_count NUMERIC,
    user_avg_transaction_amount NUMERIC,
    deviation_from_user_avg NUMERIC,
    transaction_hour INTEGER,
    transaction_day_of_week INTEGER,
    transaction_type VARCHAR(100),
    channel VARCHAR(100),
    customer_age INTEGER,
    customer_occupation VARCHAR(255),
    login_attempts INTEGER,
    account_balance NUMERIC,
    user_primary_location VARCHAR(255),
    is_unusual_location VARCHAR(10),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Alerts table for fraud alerts
CREATE TABLE alerts (
    alert_id SERIAL PRIMARY KEY,
    transaction_id INT REFERENCES transactions(transaction_id),
    alert_type VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for better query performance
CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_event_time ON transactions(event_time);
CREATE INDEX idx_transactions_is_fraud ON transactions(is_fraud);
CREATE INDEX idx_alerts_transaction_id ON alerts(transaction_id);