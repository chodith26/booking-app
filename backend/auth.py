from flask import Blueprint, request, session, g
from backend.errors import ApiError
from werkzeug.security import generate_password_hash
import pg8000.dbapi
from backend.db import get_db, fetch_one
from werkzeug.security import check_password_hash
from functools import wraps

bp = Blueprint("auth_bp", __name__, url_prefix="/api/auth")

def login_required(view):

    @wraps(view)
    def wrapped_view(**kwargs):

        # 1. Get user ID from session
        user_id = session.get("user_id")

        # 2. Check whether user is logged in
        if user_id is None:
            raise ApiError(
                401,
                "UNAUTHORIZED",
                "Authentication required."
            )

        # 3. Get database connection
        conn = get_db()

        # 4. Fetch user from database
        user = fetch_one(
            conn,
            """
            SELECT id, name, email, role
            FROM users
            WHERE id = %s;
            """,
            (user_id,)
        )

        # 5. Check whether user exists
        if user is None:
            session.clear()
            raise ApiError(
                401,
                "UNAUTHORIZED",
                "Authentication required."
            )

        # 6. Store user in Flask g
        g.user = user

        # 7. Execute original route
        return view(**kwargs)

    # 8. Return wrapped function
    return wrapped_view


def admin_required(view):

    @wraps(view)
    @login_required
    def wrapped_view(**kwargs):

        # Check whether user is an administrator
        if g.user["role"] != "admin":
            raise ApiError(
                403,
                "FORBIDDEN",
                "Administrator access required."
            )

        # Execute original route
        return view(**kwargs)

    return wrapped_view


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


@bp.route("/login", methods=["POST"])
def login():

    # 1. Read JSON request
    data = request.get_json(silent=True)

    # 2. Validate JSON object
    if not isinstance(data, dict):
        raise ApiError(
            400,
            "INVALID_INPUT",
            "Request body must be a JSON object."
        )

    # 3. Extract fields
    email = data.get("email")
    password = data.get("password")

    # 4. Validate email and password
    if not isinstance(email, str):
        raise ApiError(400, "INVALID_INPUT", "Email must be a string.")

    if not isinstance(password, str):
        raise ApiError(400, "INVALID_INPUT", "Password must be a string.")

    # 5. Normalize email
    email = email.strip().lower()

    if not email:
        raise ApiError(400, "INVALID_INPUT", "Email is required.")

    # 6. Get database connection
    conn = get_db()

    # 7. Fetch user
    user = fetch_one(
        conn,
        """
        SELECT id, name, email, password_hash, role
        FROM users
        WHERE email = %s;
        """,
        (email,)
    )

    # 8. Verify credentials
    if user is None or not check_password_hash(
        user["password_hash"], password
    ):
        raise ApiError(
            401,
            "INVALID_CREDENTIALS",
            "Invalid email or password."
        )

    # 9. Clear existing session
    session.clear()

    # 10. Store user ID
    session["user_id"] = user["id"]

    # 11. Return successful response
    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }, 200


@bp.route("/logout", methods=["POST"])
def logout():
    session.clear()
    return "", 204


@bp.route("/me", methods=["GET"])
def me():

    # 1. Read user ID from session
    user_id = session.get("user_id")

    # 2. Check whether user is logged in
    if user_id is None:
        raise ApiError(
            401,
            "UNAUTHORIZED",
            "Authentication required."
        )

    # 3. Get database connection
    conn = get_db()

    # 4. Fetch user from database
    fetch_user = fetch_one(
        conn,
        """
        SELECT id, name, email, role
        FROM users
        WHERE id = %s;
        """,
        (user_id,)
    )

    # 5. Check whether user exists
    if fetch_user is None:
        session.clear()
        raise ApiError(
            401,
            "UNAUTHORIZED",
            "Authentication required."
        )

    # 6. Return user details
    return {
        "user": fetch_user
    }, 200
