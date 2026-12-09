from flask import Blueprint, jsonify
from backend.db import get_db, fetch_one

api_bp = Blueprint("api", __name__, url_prefix="/api")

@api_bp.route("/health", methods=["GET"])
def health():
    conn = get_db()

    fetch_one(
        conn,
        "SELECT 1;"
    )

    return jsonify({
        "db": "ok",
        "status": "ok"
    }), 200
