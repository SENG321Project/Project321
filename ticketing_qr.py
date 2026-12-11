import base64
import io
import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import qrcode
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

router = APIRouter(tags=["Ticketing & QR"])

# Repodaki SQLite veritabanı dosyasına giden yol (gerekirse dosya adına göre güncellenir)
DB_PATH = Path(__file__).resolve().parent / "campusevent.db"


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_ticketing_tables() -> None:
    """Kayıt, QR bilet ve yoklama tabloları yoksa oluşturur."""
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS registrations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id INTEGER NOT NULL,
                event_id INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'CONFIRMED',
                created_at TEXT NOT NULL,
                UNIQUE(student_id, event_id)
            );

            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                registration_id INTEGER NOT NULL UNIQUE,
                qr_token TEXT NOT NULL UNIQUE,
                status TEXT NOT NULL DEFAULT 'UNUSED',
                created_at TEXT NOT NULL,
                FOREIGN KEY (registration_id) REFERENCES registrations(id)
            );

            CREATE TABLE IF NOT EXISTS attendances (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id INTEGER NOT NULL UNIQUE,
                event_id INTEGER NOT NULL,
                student_id INTEGER NOT NULL,
                verified_by INTEGER NOT NULL,
                verified_at TEXT NOT NULL,
                FOREIGN KEY (ticket_id) REFERENCES tickets(id)
            );
            """
        )


def generate_qr_base64(token: str) -> str:
    """Verilen qr_token için Base64 PNG QR kod görseli üretir."""
    img = qrcode.make(token)
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


class RegisterRequest(BaseModel):
    student_id: int
    event_id: int


class VerifyRequest(BaseModel):
    qr_token: str
    organizer_id: int
    organizer_role: Optional[str] = "ORGANIZER"


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_and_issue_ticket(payload: RegisterRequest):
    """Öğrenciyi etkinliğe kaydeder ve benzersiz QR bilet üretir."""
    init_ticketing_tables()
    now = datetime.now(timezone.utc).isoformat()

    try:
        with get_connection() as conn:
            # Etkinlik tablosu varsa varlığını ve kapasite/durum bilgisini kontrol et
            event_table = conn.execute(
                "SELECT name FROM sqlite_master WHERE type='table' AND name='events'"
            ).fetchone()

            if event_table:
                event = conn.execute(
                    "SELECT * FROM events WHERE id = ?", (payload.event_id,)
                ).fetchone()
                if not event:
                    raise HTTPException(status_code=404, detail="Event not found.")

                event_keys = event.keys()
                if "status" in event_keys and event["status"] and event["status"] != "OPEN":
                    raise HTTPException(
                        status_code=400, detail="Event is not open for registration."
                    )

                if "capacity" in event_keys and event["capacity"] is not None:
                    count_row = conn.execute(
                        """
                        SELECT COUNT(*) AS cnt
                        FROM registrations
                        WHERE event_id = ? AND status = 'CONFIRMED'
                        """,
                        (payload.event_id,),
                    ).fetchone()
                    if count_row and count_row["cnt"] >= event["capacity"]:
                        raise HTTPException(status_code=409, detail="Event capacity is full.")

            # Aynı öğrencinin aynı etkinliğe çift kaydını engelle
            existing = conn.execute(
                """
                SELECT id FROM registrations
                WHERE student_id = ? AND event_id = ? AND status = 'CONFIRMED'
                """,
                (payload.student_id, payload.event_id),
            ).fetchone()
            if existing:
                raise HTTPException(
                    status_code=409,
                    detail="Student is already registered for this event.",
                )

            cursor = conn.execute(
                """
                INSERT INTO registrations (student_id, event_id, status, created_at)
                VALUES (?, ?, 'CONFIRMED', ?)
                """,
                (payload.student_id, payload.event_id, now),
            )
            registration_id = cursor.lastrowid

            qr_token = str(uuid.uuid4())
            ticket_cursor = conn.execute(
                """
                INSERT INTO tickets (registration_id, qr_token, status, created_at)
                VALUES (?, ?, 'UNUSED', ?)
                """,
                (registration_id, qr_token, now),
            )
            ticket_id = ticket_cursor.lastrowid

        qr_base64 = generate_qr_base64(qr_token)

        return {
            "message": "Registration successful and QR ticket generated.",
            "registration_id": registration_id,
            "ticket_id": ticket_id,
            "qr_token": qr_token,
            "qr_image_base64": qr_base64,
            "ticket_status": "UNUSED",
        }
    except HTTPException:
        raise
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409, detail="Duplicate registration or ticket conflict."
        )


@router.post("/verify")
def verify_ticket_and_record_attendance(payload: VerifyRequest):
    """QR bileti doğrular, tek kullanımlık olarak işaretler ve yoklama kaydı açar."""
    init_ticketing_tables()

    if payload.organizer_role and payload.organizer_role.upper() not in {
        "ORGANIZER",
        "CLUB_REP",
        "ADMIN",
    }:
        raise HTTPException(
            status_code=403, detail="Only authorized organizers can verify tickets."
        )

    now = datetime.now(timezone.utc).isoformat()

    try:
        with get_connection() as conn:
            ticket = conn.execute(
                "SELECT * FROM tickets WHERE qr_token = ?", (payload.qr_token,)
            ).fetchone()
            if not ticket:
                raise HTTPException(
                    status_code=404, detail="Invalid or unrecognized QR ticket."
                )

            if ticket["status"] == "CANCELLED":
                raise HTTPException(status_code=400, detail="Ticket has been cancelled.")

            if ticket["status"] == "USED":
                raise HTTPException(
                    status_code=409, detail="Ticket has already been used."
                )

            registration = conn.execute(
                "SELECT * FROM registrations WHERE id = ?",
                (ticket["registration_id"],),
            ).fetchone()
            if not registration or registration["status"] != "CONFIRMED":
                raise HTTPException(
                    status_code=400, detail="Associated registration is not active."
                )

            conn.execute(
                "UPDATE tickets SET status = 'USED' WHERE id = ?", (ticket["id"],)
            )

            att_cursor = conn.execute(
                """
                INSERT INTO attendances (ticket_id, event_id, student_id, verified_by, verified_at)
                VALUES (?, ?, ?, ?, ?)
                """,
                (
                    ticket["id"],
                    registration["event_id"],
                    registration["student_id"],
                    payload.organizer_id,
                    now,
                ),
            )

        return {
            "valid": True,
            "message": "Ticket verified and attendance recorded.",
            "attendance_id": att_cursor.lastrowid,
            "event_id": registration["event_id"],
            "student_id": registration["student_id"],
            "ticket_status": "USED",
        }
    except HTTPException:
        raise
    except sqlite3.IntegrityError:
        raise HTTPException(
            status_code=409, detail="Attendance already recorded for this ticket."
        )
