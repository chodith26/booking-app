from flask import Blueprint, request, session
from backend.errors import ApiError
from werkzeug.security import generate_password_hash
import pg8000.dbapi
from backend.db import get_db, fetch_one

bp = Blueprint("auth_bp", __name__, url_prefix="/api/auth")


@bp.route("/register", methods=["POST"])
def register():

    # 1. Read JSON data
    data = request.get_json(silent=True)

    # 2. Ensure JSON is an object
    if not isinstance(data, dict):
        raise ApiError(
            400,
            "INVALID_INPUT",
            "Request body must be a JSON object."
        )

    # 3. Extract fields
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    # 4. Validate name
    if not isinstance(name, str):
        raise ApiError(400, "INVALID_INPUT", "Name must be a string.")

    name = name.strip()

    if not 1 <= len(name) <= 60:
        raise ApiError(
            400,
            "INVALID_INPUT",
            "Name must contain between 1 and 60 characters."
        )

    # 5. Validate email
    if not isinstance(email, str):
        raise ApiError(400, "INVALID_INPUT", "Email must be a string.")

    email = email.strip().lower()

    if not email or "@" not in email:
        raise ApiError(
            400,
            "INVALID_INPUT",
            "A valid email address is required."
        )

    # 6. Validate password
    if not isinstance(password, str):
        raise ApiError(400, "INVALID_INPUT", "Password must be a string.")

    if not 8 <= len(password) <= 128:
        raise ApiError(
            400,
            "INVALID_INPUT",
            "Password must contain between 8 and 128 characters."
        )

    # 7. Hash password
    password_hash = generate_password_hash(password)

    # 8. Get database connection
    conn = get_db()

    try:
        # 9. Insert user and retrieve created user details
        user = fetch_one(
            conn,
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (%s, %s, %s)
            RETURNING id, name, email, role;
            """,
            (name, email, password_hash)
        )

        # 10. Commit transaction
        conn.commit()

    except pg8000.dbapi.DatabaseError as ex:

        # 11. Roll back failed transaction
        conn.rollback()

        # 12. Extract PostgreSQL SQLSTATE
        sqlstate = None

        if ex.args and isinstance(ex.args[0], dict):
            sqlstate = ex.args[0].get("C")

        # 13. Handle duplicate email
        if sqlstate == "23505":
            raise ApiError(
                409,
                "EMAIL_TAKEN",
                "An account with this email already exists."
            )

        # Re-raise unexpected database errors
        raise

    # 14. Log the newly registered user in
    session.clear()
    session["user_id"] = user["id"]

    # 15. Return success response
    return {
        "message": "Registration successful",
        "user": user
    }, 201
