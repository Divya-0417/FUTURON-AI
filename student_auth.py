
import re
import os
import jwt

from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv
from pwdlib import PasswordHash

from db_connection import get_db_connection


load_dotenv()

password_hash = PasswordHash.recommended()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60


if not JWT_SECRET_KEY:
    raise RuntimeError("JWT_SECRET_KEY is missing from .env")


def create_access_token(student_id):
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(student_id),
        "exp": expire
    }

    token = jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )

    return token


def get_student_id_from_token(token):
    try:
        payload = jwt.decode(
            token,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM]
        )

        student_id = payload.get("sub")

        if not student_id:
            raise ValueError("Invalid authentication token.")

        return int(student_id)

    except jwt.InvalidTokenError:
        raise ValueError("Invalid or expired authentication token.")

    except (TypeError, ValueError):
        raise ValueError("Invalid authentication token.")


def validate_registration(full_name, email, password):
    full_name = full_name.strip()
    email = email.strip().lower()

    if not full_name:
        raise ValueError("Full name is required.")

    if len(full_name) < 2:
        raise ValueError("Name must contain at least 2 characters.")

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise ValueError("Please enter a valid email address.")

    if len(password) < 8:
        raise ValueError("Password must contain at least 8 characters.")

    return full_name, email


def register_student(full_name, email, password):
    full_name, email = validate_registration(
        full_name, email, password
    )

    hashed_password = password_hash.hash(password)

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO students (full_name, email, password_hash)
            VALUES (%s, %s, %s)
        """

        cursor.execute(
            query,
            (full_name, email, hashed_password)
        )

        connection.commit()

        return {
            "success": True,
            "student_id": cursor.lastrowid,
            "full_name": full_name,
            "email": email,
            "message": "Registration successful!"
        }

    except Exception as error:
        if connection:
            connection.rollback()

        if getattr(error, "errno", None) == 1062:
            raise ValueError("This email is already registered.")

        raise RuntimeError("Registration failed. Please try again.")

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()


def login_student(email, password):
    email = email.strip().lower()

    if not email or not password:
        raise ValueError("Email and password are required.")

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            SELECT student_id, full_name, email, password_hash
            FROM students
            WHERE email = %s
        """

        cursor.execute(query, (email,))
        student = cursor.fetchone()

        if not student:
            raise ValueError("Invalid email or password.")

        student_id, full_name, student_email, hashed_password = student

        if not password_hash.verify(password, hashed_password):
            raise ValueError("Invalid email or password.")

        access_token = create_access_token(student_id)

        return {
            "success": True,
            "student_id": student_id,
            "full_name": full_name,
            "email": student_email,
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "message": "Login successful!"
        }

    except ValueError:
        raise

    except Exception:
        raise RuntimeError("Login failed. Please try again.")

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()
