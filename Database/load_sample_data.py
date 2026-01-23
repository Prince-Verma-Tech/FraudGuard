"""
Generate and load sample fraud detection data into the database.
This creates realistic transaction data with both legitimate and fraudulent patterns.
"""

import psycopg2
import random
import numpy as np
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv(os.path.join(os.path.dirname(__file__), '..', 'backend', '.env'))

DATABASE_URL = os.getenv("DATABASE_URL")

# Sample data pools
TRANSACTION_TYPES = ["Purchase", "Withdrawal", "Transfer", "Deposit", "Payment"]
LOCATIONS = ["New York", "Los Angeles", "Chicago", "Houston", "Phoenix", "Philadelphia", 
             "San Antonio", "San Diego", "Dallas", "San Jose", "Unknown", "Foreign"]
CHANNELS = ["Online", "ATM", "Branch", "Mobile", "Phone"]
OCCUPATIONS = ["Engineer", "Doctor", "Teacher", "Student", "Retired", "Business Owner",
               "Manager", "Analyst", "Designer", "Developer", "Unemployed"]

def generate_legitimate_transaction(account_id, user_avg_amount, user_primary_location):
    """Generate a legitimate transaction with normal patterns."""
    
    # Normal transaction amounts (around user average)
    amount = max(10, np.random.normal(user_avg_amount, user_avg_amount * 0.3))
    
    # Normal business hours (8 AM - 10 PM)
    hour = random.choices(range(24), weights=[1,1,1,1,1,2,3,5,8,10,10,10,10,10,8,8,10,10,8,6,5,4,2,1])[0]
    
    # Weekdays more common
    day_of_week = random.choices(range(7), weights=[10,10,10,10,10,5,5])[0]
    
    # Usually from primary location
    location = user_primary_location if random.random() < 0.9 else random.choice(LOCATIONS[:10])
    is_unusual_location = "No" if location == user_primary_location else "Yes"
    
    # Normal channels
    channel = random.choice(["Online", "Mobile", "Branch", "ATM"])
    
    # Normal transaction type
    tx_type = random.choice(["Purchase", "Payment", "Transfer"])
    
    # Low login attempts
    login_attempts = random.choices([1, 2, 3], weights=[80, 15, 5])[0]
    
    # Normal transaction duration
    duration = np.random.normal(60, 30)
    
    return {
        "amount": round(amount, 2),
        "hour": hour,
        "day_of_week": day_of_week,
        "location": location,
        "is_unusual_location": is_unusual_location,
        "channel": channel,
        "tx_type": tx_type,
        "login_attempts": login_attempts,
        "duration": max(5, duration)
    }

def generate_fraudulent_transaction(account_id, user_avg_amount, user_primary_location):
    """Generate a fraudulent transaction with suspicious patterns."""
    
    fraud_patterns = [
        "large_amount",
        "unusual_time",
        "unusual_location",
        "multiple_login_attempts",
        "rapid_transaction"
    ]
    
    pattern = random.choice(fraud_patterns)
    
    if pattern == "large_amount":
        # Unusually large amount
        amount = user_avg_amount * random.uniform(5, 20)
        hour = random.randint(0, 23)
        location = user_primary_location
        is_unusual_location = "No"
        login_attempts = random.randint(1, 3)
        duration = random.uniform(30, 120)
        
    elif pattern == "unusual_time":
        # Late night/early morning transactions
        amount = user_avg_amount * random.uniform(1.5, 5)
        hour = random.choice([0, 1, 2, 3, 4, 5, 23])
        location = random.choice(LOCATIONS)
        is_unusual_location = "Yes" if location != user_primary_location else "No"
        login_attempts = random.randint(1, 5)
        duration = random.uniform(20, 180)
        
    elif pattern == "unusual_location":
        # Foreign or unknown location
        amount = user_avg_amount * random.uniform(2, 8)
        hour = random.randint(0, 23)
        location = random.choice(["Unknown", "Foreign", "Foreign"])
        is_unusual_location = "Yes"
        login_attempts = random.randint(2, 8)
        duration = random.uniform(40, 200)
        
    elif pattern == "multiple_login_attempts":
        # Many failed login attempts
        amount = user_avg_amount * random.uniform(1, 4)
        hour = random.randint(0, 23)
        location = random.choice(LOCATIONS)
        is_unusual_location = "Yes" if location != user_primary_location else "No"
        login_attempts = random.randint(5, 15)
        duration = random.uniform(100, 300)
        
    else:  # rapid_transaction
        # Very quick transaction
        amount = user_avg_amount * random.uniform(2, 6)
        hour = random.randint(0, 23)
        location = random.choice(LOCATIONS)
        is_unusual_location = "Yes" if location != user_primary_location else "No"
        login_attempts = random.randint(1, 4)
        duration = random.uniform(1, 15)
    
    # Fraudulent transactions often use ATM or Online
    channel = random.choice(["ATM", "Online", "Online", "Phone"])
    
    # Often withdrawals or transfers
    tx_type = random.choice(["Withdrawal", "Transfer", "Purchase"])
    
    # Weekend more common for fraud
    day_of_week = random.choices(range(7), weights=[5,5,5,5,5,15,15])[0]
    
    return {
        "amount": round(amount, 2),
        "hour": hour,
        "day_of_week": day_of_week,
        "location": location,
        "is_unusual_location": is_unusual_location,
        "channel": channel,
        "tx_type": tx_type,
        "login_attempts": login_attempts,
        "duration": max(1, duration)
    }

def generate_sample_data(num_transactions=500, fraud_ratio=0.15):
    """Generate sample transaction data."""
    
    print(f"Generating {num_transactions} sample transactions...")
    print(f"Fraud ratio: {fraud_ratio * 100}%")
    
    # Create diverse user profiles
    num_users = 50
    users = {}
    
    for i in range(num_users):
        account_id = f"ACC{str(i+1).zfill(6)}"
        users[account_id] = {
            "age": random.randint(18, 75),
            "occupation": random.choice(OCCUPATIONS),
            "primary_location": random.choice(LOCATIONS[:10]),
            "avg_amount": random.uniform(50, 1000),
            "balance": random.uniform(1000, 50000),
            "tx_count": 0
        }
    
    transactions = []
    num_fraud = int(num_transactions * fraud_ratio)
    num_legitimate = num_transactions - num_fraud
    
    # Generate legitimate transactions
    for i in range(num_legitimate):
        account_id = random.choice(list(users.keys()))
        user = users[account_id]
        
        tx = generate_legitimate_transaction(account_id, user["avg_amount"], user["primary_location"])
        
        user["tx_count"] += 1
        deviation = abs(tx["amount"] - user["avg_amount"])
        
        transactions.append({
            "account_id": account_id,
            "amount": tx["amount"],
            "location": tx["location"],
            "is_fraud": False,
            "fraud_probability": round(random.uniform(0.01, 0.3), 4),
            "user_transaction_count": user["tx_count"],
            "user_avg_transaction_amount": round(user["avg_amount"], 2),
            "deviation_from_user_avg": round(deviation, 2),
            "transaction_hour": tx["hour"],
            "transaction_day_of_week": tx["day_of_week"],
            "transaction_type": tx["tx_type"],
            "channel": tx["channel"],
            "customer_age": user["age"],
            "customer_occupation": user["occupation"],
            "login_attempts": tx["login_attempts"],
            "account_balance": round(user["balance"], 2),
            "user_primary_location": user["primary_location"],
            "is_unusual_location": tx["is_unusual_location"],
            "event_time": datetime.now() - timedelta(days=random.randint(0, 30), 
                                                     hours=random.randint(0, 23),
                                                     minutes=random.randint(0, 59))
        })
    
    # Generate fraudulent transactions
    for i in range(num_fraud):
        account_id = random.choice(list(users.keys()))
        user = users[account_id]
        
        tx = generate_fraudulent_transaction(account_id, user["avg_amount"], user["primary_location"])
        
        user["tx_count"] += 1
        deviation = abs(tx["amount"] - user["avg_amount"])
        
        transactions.append({
            "account_id": account_id,
            "amount": tx["amount"],
            "location": tx["location"],
            "is_fraud": True,
            "fraud_probability": round(random.uniform(0.6, 0.99), 4),
            "user_transaction_count": user["tx_count"],
            "user_avg_transaction_amount": round(user["avg_amount"], 2),
            "deviation_from_user_avg": round(deviation, 2),
            "transaction_hour": tx["hour"],
            "transaction_day_of_week": tx["day_of_week"],
            "transaction_type": tx["tx_type"],
            "channel": tx["channel"],
            "customer_age": user["age"],
            "customer_occupation": user["occupation"],
            "login_attempts": tx["login_attempts"],
            "account_balance": round(user["balance"], 2),
            "user_primary_location": user["primary_location"],
            "is_unusual_location": tx["is_unusual_location"],
            "event_time": datetime.now() - timedelta(days=random.randint(0, 30),
                                                     hours=random.randint(0, 23),
                                                     minutes=random.randint(0, 59))
        })
    
    # Shuffle transactions
    random.shuffle(transactions)
    
    print(f"[OK] Generated {len(transactions)} transactions")
    print(f"  - Legitimate: {num_legitimate}")
    print(f"  - Fraudulent: {num_fraud}")
    
    return transactions

def load_data_to_database(transactions):
    """Load transactions into PostgreSQL database."""
    
    try:
        print(f"\nConnecting to database...")
        conn = psycopg2.connect(DATABASE_URL)
        cursor = conn.cursor()
        
        print(f"Inserting {len(transactions)} transactions...")
        
        for i, tx in enumerate(transactions):
            cursor.execute("""
                INSERT INTO transactions (
                    account_id, amount, location, event_time, is_fraud, fraud_probability,
                    user_transaction_count, user_avg_transaction_amount, deviation_from_user_avg,
                    transaction_hour, transaction_day_of_week, transaction_type, channel,
                    customer_age, customer_occupation, login_attempts, account_balance,
                    user_primary_location, is_unusual_location
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                tx["account_id"], tx["amount"], tx["location"], tx["event_time"],
                tx["is_fraud"], tx["fraud_probability"], tx["user_transaction_count"],
                tx["user_avg_transaction_amount"], tx["deviation_from_user_avg"],
                tx["transaction_hour"], tx["transaction_day_of_week"], tx["transaction_type"],
                tx["channel"], tx["customer_age"], tx["customer_occupation"],
                tx["login_attempts"], tx["account_balance"], tx["user_primary_location"],
                tx["is_unusual_location"]
            ))
            
            if (i + 1) % 100 == 0:
                print(f"  Inserted {i + 1}/{len(transactions)} transactions...")
        
        conn.commit()
        
        # Verify data
        cursor.execute("SELECT COUNT(*) FROM transactions WHERE is_fraud = true")
        fraud_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM transactions WHERE is_fraud = false")
        legit_count = cursor.fetchone()[0]
        
        print(f"\n[OK] Data loaded successfully!")
        print(f"  - Total transactions: {fraud_count + legit_count}")
        print(f"  - Fraudulent: {fraud_count}")
        print(f"  - Legitimate: {legit_count}")
        
        cursor.close()
        conn.close()
        
        return True
        
    except Exception as e:
        print(f"[ERROR] Failed to load data: {e}")
        return False

def main():
    """Main function."""
    print("=" * 60)
    print("  FraudGuard Sample Data Generator")
    print("=" * 60)
    
    # Generate data
    transactions = generate_sample_data(num_transactions=500, fraud_ratio=0.15)
    
    # Load to database
    if load_data_to_database(transactions):
        print("\n" + "=" * 60)
        print("  [SUCCESS] Sample data loaded!")
        print("=" * 60)
        print("\nYou can now:")
        print("  1. View transactions at http://localhost:8000/transactions/history")
        print("  2. Test the frontend at http://localhost:3000")
        print("  3. Score new transactions via the API")
    else:
        print("\n[ERROR] Failed to load sample data")

if __name__ == "__main__":
    main()
