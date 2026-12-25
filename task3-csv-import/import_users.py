
import csv
import sqlite3
import re

# Connect to SQLite database
connection = sqlite3.connect("users.db")

inserted = 0
skipped = 0

try:
    cursor = connection.cursor()

    # Create users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL COLLATE NOCASE UNIQUE
        )
    """)

    # Read CSV file (utf-8-sig handles BOM)
    with open("users_test.csv", "r", newline="", encoding="utf-8-sig") as file:
        csv_reader = csv.DictReader(file)

        # Validate CSV headers before processing rows
        if not csv_reader.fieldnames:
            raise ValueError("CSV file is empty or missing its header.")

        # Normalize header names
        csv_reader.fieldnames = [
            header.strip().lower() for header in csv_reader.fieldnames
        ]

        required_columns = {"name", "email"}
        missing_columns = required_columns - set(csv_reader.fieldnames)

        if missing_columns:
            raise ValueError(
                f"CSV is missing required column(s): {', '.join(sorted(missing_columns))}"
            )

        for row in csv_reader:
            # Handle missing values and normalize data
            name = (row.get("name") or "").strip()
            email = (row.get("email") or "").strip().lower()

            # Validation 1: Check required fields
            if not name or not email:
                print(f"Skipped: Missing name or email - {row}")
                skipped += 1
                continue

            # Validation 2: Check email format
            if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email):
                print(f"Skipped: Invalid email - {email}")
                skipped += 1
                continue

            # Validation 3: Prevent duplicate emails (case-insensitive)
            cursor.execute(
                "SELECT id FROM users WHERE LOWER(email) = ?",
                (email,)
            )

            if cursor.fetchone():
                print(f"Skipped: Duplicate email - {email}")
                skipped += 1
                continue

            # Insert valid user
            cursor.execute(
                "INSERT INTO users (name, email) VALUES (?, ?)",
                (name, email)
            )
            inserted += 1

    # Save changes
    connection.commit()

    # Display stored users
    print("\n--- Users Stored in Database ---")
    cursor.execute("SELECT * FROM users")

    for user in cursor.fetchall():
        print(user)

    # Display import summary
    print("\n--- Import Summary ---")
    print(f"Successfully inserted: {inserted}")
    print(f"Rows skipped: {skipped}")

except Exception:
    connection.rollback()
    raise

finally:
    # Always close the database connection
    connection.close()
