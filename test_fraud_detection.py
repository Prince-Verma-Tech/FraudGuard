"""
Test script to verify fraud detection is working correctly.
This script tests the API with both legitimate and fraudulent transactions.
"""

import requests
import json
from datetime import datetime

API_BASE_URL = "http://localhost:8000"

# Test transactions
LEGITIMATE_TRANSACTION = {
    "account_id": "TEST_ACC_001",
    "TransactionAmount": 150.00,
    "CustomerAge": 35,
    "TransactionDuration": 60.0,
    "LoginAttempts": 1,
    "AccountBalance": 5000.00,
    "user_transaction_count": 120.0,
    "user_avg_transaction_amount": 200.00,
    "deviation_from_user_avg": 50.00,
    "transaction_hour": 14,
    "transaction_day_of_week": 2,
    "TransactionType": "Purchase",
    "Location": "New York",
    "Channel": "Online",
    "CustomerOccupation": "Engineer",
    "user_primary_location": "New York",
    "is_unusual_location": "No"
}

FRAUDULENT_TRANSACTION_1 = {
    "account_id": "TEST_ACC_002",
    "TransactionAmount": 5000.00,  # Very large amount
    "CustomerAge": 25,
    "TransactionDuration": 10.0,  # Very quick
    "LoginAttempts": 8,  # Many login attempts
    "AccountBalance": 1000.00,
    "user_transaction_count": 50.0,
    "user_avg_transaction_amount": 100.00,
    "deviation_from_user_avg": 4900.00,  # Huge deviation
    "transaction_hour": 3,  # 3 AM - unusual time
    "transaction_day_of_week": 6,  # Sunday
    "TransactionType": "Withdrawal",
    "Location": "Unknown",  # Unknown location
    "Channel": "ATM",
    "CustomerOccupation": "Student",
    "user_primary_location": "Boston",
    "is_unusual_location": "Yes"
}

FRAUDULENT_TRANSACTION_2 = {
    "account_id": "TEST_ACC_003",
    "TransactionAmount": 3500.00,
    "CustomerAge": 42,
    "TransactionDuration": 5.0,  # Extremely quick
    "LoginAttempts": 12,  # Very many login attempts
    "AccountBalance": 2000.00,
    "user_transaction_count": 80.0,
    "user_avg_transaction_amount": 250.00,
    "deviation_from_user_avg": 3250.00,
    "transaction_hour": 2,  # 2 AM
    "transaction_day_of_week": 5,  # Saturday
    "TransactionType": "Transfer",
    "Location": "Foreign",
    "Channel": "Online",
    "CustomerOccupation": "Retired",
    "user_primary_location": "Chicago",
    "is_unusual_location": "Yes"
}

FRAUDULENT_TRANSACTION_3 = {
    "account_id": "TEST_ACC_004",
    "TransactionAmount": 8000.00,  # Extremely large
    "CustomerAge": 28,
    "TransactionDuration": 180.0,
    "LoginAttempts": 15,  # Excessive login attempts
    "AccountBalance": 3000.00,
    "user_transaction_count": 30.0,
    "user_avg_transaction_amount": 150.00,
    "deviation_from_user_avg": 7850.00,  # Massive deviation
    "transaction_hour": 1,  # 1 AM
    "transaction_day_of_week": 6,
    "TransactionType": "Withdrawal",
    "Location": "Unknown",
    "Channel": "ATM",
    "CustomerOccupation": "Unemployed",
    "user_primary_location": "Los Angeles",
    "is_unusual_location": "Yes"
}

def test_health():
    """Test the health endpoint."""
    print("=" * 70)
    print("Testing Health Endpoint")
    print("=" * 70)
    
    try:
        response = requests.get(f"{API_BASE_URL}/health", timeout=5)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        return response.status_code == 200
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Health check failed: {e}")
        print("\nMake sure the backend server is running:")
        print("  python start_project.py")
        return False

def test_transaction(transaction, expected_fraud=False):
    """Test a single transaction."""
    print("\n" + "-" * 70)
    print(f"Testing Transaction: {transaction['account_id']}")
    print("-" * 70)
    
    # Print key fraud indicators
    print(f"Amount: ${transaction['TransactionAmount']:.2f}")
    print(f"Deviation from average: ${transaction['deviation_from_user_avg']:.2f}")
    print(f"Time: {transaction['transaction_hour']}:00 (Day {transaction['transaction_day_of_week']})")
    print(f"Location: {transaction['Location']} (Unusual: {transaction['is_unusual_location']})")
    print(f"Login Attempts: {transaction['LoginAttempts']}")
    print(f"Duration: {transaction['TransactionDuration']}s")
    print(f"Expected Fraud: {'YES' if expected_fraud else 'NO'}")
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/transactions/score",
            json=transaction,
            headers={"Content-Type": "application/json"},
            timeout=10
        )
        
        if response.status_code == 200:
            result = response.json()
            is_fraud = result.get("is_fraud", False)
            anomaly_score = result.get("anomaly_score", 0)
            
            print(f"\n[RESULT]")
            print(f"  Fraud Detected: {'YES' if is_fraud else 'NO'}")
            print(f"  Anomaly Score: {anomaly_score:.4f}")
            
            # Check if prediction matches expectation
            if is_fraud == expected_fraud:
                print(f"  [OK] Prediction matches expectation!")
                return True
            else:
                print(f"  [WARNING] Prediction does not match expectation")
                print(f"    Expected: {'FRAUD' if expected_fraud else 'LEGITIMATE'}")
                print(f"    Got: {'FRAUD' if is_fraud else 'LEGITIMATE'}")
                return False
        else:
            print(f"[ERROR] Status Code: {response.status_code}")
            print(f"Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Request failed: {e}")
        return False

def test_transaction_history():
    """Test the transaction history endpoint."""
    print("\n" + "=" * 70)
    print("Testing Transaction History Endpoint")
    print("=" * 70)
    
    try:
        response = requests.get(f"{API_BASE_URL}/transactions/history?limit=10", timeout=5)
        
        if response.status_code == 200:
            transactions = response.json()
            print(f"[OK] Retrieved {len(transactions)} transactions")
            
            if len(transactions) > 0:
                print("\nSample transactions:")
                for i, tx in enumerate(transactions[:5]):
                    fraud_status = "FRAUD" if tx.get("is_fraud") else "LEGIT"
                    print(f"  {i+1}. ID: {tx.get('id')}, Amount: ${tx.get('amount', 0):.2f}, "
                          f"Status: {fraud_status}, Score: {tx.get('fraud_probability', 0):.4f}")
                return True
            else:
                print("[WARNING] No transactions in database")
                return True
        else:
            print(f"[ERROR] Status Code: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"[ERROR] Request failed: {e}")
        return False

def main():
    """Main test function."""
    print("\n" + "=" * 70)
    print("  FraudGuard Fraud Detection Test Suite")
    print("=" * 70)
    print(f"Testing API at: {API_BASE_URL}")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("=" * 70)
    
    # Test 1: Health check
    if not test_health():
        print("\n[FAILED] Backend server is not running. Exiting.")
        return
    
    # Test 2: Transaction history
    test_transaction_history()
    
    # Test 3: Legitimate transaction
    print("\n" + "=" * 70)
    print("Test Case 1: Legitimate Transaction")
    print("=" * 70)
    test_transaction(LEGITIMATE_TRANSACTION, expected_fraud=False)
    
    # Test 4: Fraudulent transactions
    print("\n" + "=" * 70)
    print("Test Case 2: Fraudulent Transaction (Large Amount + Late Night)")
    print("=" * 70)
    test_transaction(FRAUDULENT_TRANSACTION_1, expected_fraud=True)
    
    print("\n" + "=" * 70)
    print("Test Case 3: Fraudulent Transaction (Foreign Location + Many Login Attempts)")
    print("=" * 70)
    test_transaction(FRAUDULENT_TRANSACTION_2, expected_fraud=True)
    
    print("\n" + "=" * 70)
    print("Test Case 4: Fraudulent Transaction (Extreme Amount + Excessive Login Attempts)")
    print("=" * 70)
    test_transaction(FRAUDULENT_TRANSACTION_3, expected_fraud=True)
    
    # Summary
    print("\n" + "=" * 70)
    print("  Test Suite Complete")
    print("=" * 70)
    print("\nNext steps:")
    print("  1. Review the results above")
    print("  2. Check the frontend at http://localhost:3000")
    print("  3. View API docs at http://localhost:8000/docs")
    print("  4. Check transaction history at http://localhost:8000/transactions/history")

if __name__ == "__main__":
    main()
