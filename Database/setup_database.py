"""
Database Setup Script for FraudGuard
This script creates the PostgreSQL database and sets up the schema.
"""

import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
import os
import sys

# Database configuration
DB_HOST = "localhost"
DB_PORT = "5432"
DB_USER = "postgres"
DB_PASSWORD = "postgres"
DB_NAME = "fraudguard_db"

def create_database():
    """Create the fraudguard_db database if it doesn't exist."""
    try:
        # Connect to PostgreSQL server (default postgres database)
        print(f"Connecting to PostgreSQL server at {DB_HOST}:{DB_PORT}...")
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database="postgres"
        )
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()
        
        # Check if database exists
        cursor.execute(f"SELECT 1 FROM pg_database WHERE datname = '{DB_NAME}'")
        exists = cursor.fetchone()
        
        if exists:
            print(f"[OK] Database '{DB_NAME}' already exists")
        else:
            # Create database
            print(f"Creating database '{DB_NAME}'...")
            cursor.execute(f"CREATE DATABASE {DB_NAME}")
            print(f"[OK] Database '{DB_NAME}' created successfully")
        
        cursor.close()
        conn.close()
        return True
        
    except psycopg2.Error as e:
        print(f"[ERROR] Error creating database: {e}")
        return False

def setup_schema():
    """Execute the schema.sql file to create tables."""
    try:
        # Connect to the fraudguard_db database
        print(f"\nConnecting to database '{DB_NAME}'...")
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        cursor = conn.cursor()
        
        # Read and execute schema.sql
        schema_path = os.path.join(os.path.dirname(__file__), 'schema.sql')
        print(f"Reading schema from {schema_path}...")
        
        with open(schema_path, 'r') as f:
            schema_sql = f.read()
        
        print("Executing schema SQL...")
        cursor.execute(schema_sql)
        conn.commit()
        
        # Verify tables were created
        cursor.execute("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        """)
        tables = cursor.fetchall()
        
        print("\n[OK] Schema created successfully!")
        print("Tables created:")
        for table in tables:
            print(f"  - {table[0]}")
        
        cursor.close()
        conn.close()
        return True
        
    except FileNotFoundError:
        print(f"[ERROR] Error: schema.sql not found at {schema_path}")
        return False
    except psycopg2.Error as e:
        print(f"[ERROR] Error setting up schema: {e}")
        return False

def test_connection():
    """Test the database connection."""
    try:
        print(f"\nTesting connection to '{DB_NAME}'...")
        conn = psycopg2.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        cursor = conn.cursor()
        
        # Test query
        cursor.execute("SELECT version();")
        version = cursor.fetchone()
        print(f"[OK] Connection successful!")
        print(f"PostgreSQL version: {version[0][:50]}...")
        
        # Check table counts
        cursor.execute("SELECT COUNT(*) FROM transactions")
        tx_count = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM alerts")
        alert_count = cursor.fetchone()[0]
        
        print(f"\nCurrent data:")
        print(f"  - Transactions: {tx_count}")
        print(f"  - Alerts: {alert_count}")
        
        cursor.close()
        conn.close()
        return True
        
    except psycopg2.Error as e:
        print(f"[ERROR] Connection test failed: {e}")
        return False

def main():
    """Main setup function."""
    print("=" * 60)
    print("  FraudGuard Database Setup")
    print("=" * 60)
    
    # Step 1: Create database
    if not create_database():
        print("\n[ERROR] Database creation failed. Please check your PostgreSQL installation.")
        print("  Make sure PostgreSQL is running and credentials are correct.")
        sys.exit(1)
    
    # Step 2: Setup schema
    if not setup_schema():
        print("\n[ERROR] Schema setup failed.")
        sys.exit(1)
    
    # Step 3: Test connection
    if not test_connection():
        print("\n[ERROR] Connection test failed.")
        sys.exit(1)
    
    print("\n" + "=" * 60)
    print("  [SUCCESS] Database setup complete!")
    print("=" * 60)
    print("\nYou can now start the backend server:")
    print("  cd backend")
    print("  python run.py")
    print("\nOr use the unified runner:")
    print("  python start_project.py")

if __name__ == "__main__":
    main()
