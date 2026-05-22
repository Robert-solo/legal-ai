import json
import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "debate_history.db"


def _conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS debate_records (
                id         TEXT PRIMARY KEY,
                data       TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)
        conn.commit()


def get_all_records() -> list[dict]:
    with _conn() as conn:
        rows = conn.execute(
            "SELECT data FROM debate_records ORDER BY created_at DESC LIMIT 50"
        ).fetchall()
    return [json.loads(row["data"]) for row in rows]


def upsert_record(record: dict) -> None:
    with _conn() as conn:
        conn.execute(
            "INSERT OR REPLACE INTO debate_records (id, data, created_at) VALUES (?, ?, ?)",
            (record["id"], json.dumps(record), record.get("created_at", "")),
        )
        conn.commit()


def remove_record(record_id: str) -> None:
    with _conn() as conn:
        conn.execute("DELETE FROM debate_records WHERE id = ?", (record_id,))
        conn.commit()


def clear_records() -> None:
    with _conn() as conn:
        conn.execute("DELETE FROM debate_records")
        conn.commit()
