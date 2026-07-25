import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).resolve().parents[2] / "pm.db"

DEFAULT_BOARD_DATA = {
    "columns": [
        {
            "id": "col-planned",
            "title": "Planned 🎯",
            "cardIds": ["card-1", "card-2", "card-3"],
        },
        {
            "id": "col-progress",
            "title": "In Progress ⚡",
            "cardIds": ["card-4", "card-5"],
        },
        {
            "id": "col-completed",
            "title": "Completed ✨",
            "cardIds": ["card-6", "card-7"],
        },
    ],
    "cards": {
        "card-1": {
            "id": "card-1",
            "title": "Algorithm Practice - Trees",
            "details": "Solve 3 binary search tree practice problems on LeetCode.",
            "subject": "CS 101",
            "subjectColor": "#6366F1",
            "estimatedMinutes": 45,
            "dueDate": "Today 5 PM",
            "isAiGenerated": True,
        },
        "card-2": {
            "id": "card-2",
            "title": "Eigenvalues Problem Set",
            "details": "Complete Problems 4 through 12 in Chapter 5.",
            "subject": "MATH 201",
            "subjectColor": "#10B981",
            "estimatedMinutes": 60,
            "dueDate": "Tomorrow",
        },
        "card-3": {
            "id": "card-3",
            "title": "Outline Romanticism Essay",
            "details": "Draft thesis statement and 3 supporting paragraph quotes.",
            "subject": "LIT 105",
            "subjectColor": "#F43F5E",
            "estimatedMinutes": 30,
            "dueDate": "In 3 days",
        },
        "card-4": {
            "id": "card-4",
            "title": "Lab Report - Projectile Motion",
            "details": "Calculate uncertainties and format graph figures.",
            "subject": "PHYS 202",
            "subjectColor": "#0EA5E9",
            "estimatedMinutes": 90,
            "dueDate": "Today",
        },
        "card-5": {
            "id": "card-5",
            "title": "Review CS Midterm Flashcards",
            "details": "Run 20 spaced-repetition cards on sorting algorithms.",
            "subject": "CS 101",
            "subjectColor": "#6366F1",
            "estimatedMinutes": 20,
            "isAiGenerated": True,
        },
        "card-6": {
            "id": "card-6",
            "title": "Submit Industrial Rev Response",
            "details": "Turned in 500-word response paper on Canvas.",
            "subject": "HIST 110",
            "subjectColor": "#F59E0B",
            "estimatedMinutes": 40,
            "dueDate": "Yesterday",
        },
        "card-7": {
            "id": "card-7",
            "title": "Weekly Planning & Goal Sync",
            "details": "Organized study schedule and upcoming assignment deadlines.",
            "subject": "Personal",
            "subjectColor": "#8B5CF6",
            "estimatedMinutes": 15,
        },
    },
}


def init_db(db_path: Path | None = None) -> None:
    """Initialize the database with schema and seed data if it does not exist."""
    if db_path is None:
        db_path = DB_PATH

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS boards (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL DEFAULT 'My Board',
            data TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            UNIQUE(user_id, name)
        )
        """
    )

    for default_user in ["user", "Alex", "Radhi"]:
        cursor.execute("INSERT OR IGNORE INTO users (username) VALUES (?)", (default_user,))
        cursor.execute("SELECT id FROM users WHERE username = ?", (default_user,))
        u_row = cursor.fetchone()
        if u_row:
            cursor.execute(
                "INSERT OR IGNORE INTO boards (user_id, name, data) VALUES (?, ?, ?)",
                (u_row[0], "My Board", json.dumps(DEFAULT_BOARD_DATA)),
            )

    conn.commit()
    conn.close()


def get_board(username: str, db_path: Path | None = None) -> dict:
    """Fetch board data for a given username, auto-creating user & default board if missing."""
    if not username or not username.strip():
        raise ValueError("No board found for empty username")

    if db_path is None:
        db_path = DB_PATH

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT b.data FROM boards b
        JOIN users u ON b.user_id = u.id
        WHERE u.username = ?
        LIMIT 1
        """,
        (username,),
    )

    row = cursor.fetchone()

    if not row:
        cursor.execute("INSERT OR IGNORE INTO users (username) VALUES (?)", (username,))
        cursor.execute("SELECT id FROM users WHERE username = ?", (username,))
        user_row = cursor.fetchone()
        if user_row:
            user_id = user_row[0]
            cursor.execute(
                "INSERT OR IGNORE INTO boards (user_id, name, data) VALUES (?, ?, ?)",
                (user_id, "My Board", json.dumps(DEFAULT_BOARD_DATA)),
            )
            conn.commit()

        cursor.execute(
            """
            SELECT b.data FROM boards b
            JOIN users u ON b.user_id = u.id
            WHERE u.username = ?
            LIMIT 1
            """,
            (username,),
        )
        row = cursor.fetchone()

    conn.close()

    if not row:
        raise ValueError(f"No board found for user: {username}")

    return json.loads(row[0])


def update_board(username: str, board_data: dict, db_path: Path | None = None) -> dict:
    """Update board data for a given username."""
    if not username or not username.strip():
        raise ValueError("No board found for empty username")

    if db_path is None:
        db_path = DB_PATH

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    cursor.execute("INSERT OR IGNORE INTO users (username) VALUES (?)", (username,))
    cursor.execute("SELECT id FROM users WHERE username = ?", (username,))
    user_row = cursor.fetchone()

    if user_row:
        user_id = user_row[0]
        cursor.execute(
            """
            INSERT INTO boards (user_id, name, data) VALUES (?, 'My Board', ?)
            ON CONFLICT(user_id, name) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP
            """,
            (user_id, json.dumps(board_data)),
        )

    conn.commit()
    conn.close()

    return board_data
