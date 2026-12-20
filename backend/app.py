from flask import Flask
from backend import config
from backend.db import close_db
from backend.errors import register_error_handlers
from backend.routes import api_bp
from backend.auth import bp
from backend.resources import resources_bp
from backend.bookings import bookings_bp
from backend.admin import admin_bp
import os

def create_app():
    app = Flask(__name__)
    app.config.from_object(config)

    if not app.config.get("SECRET_KEY"):
        raise RuntimeError("SECRET_KEY is missing!")
    app.teardown_appcontext(close_db)
    register_error_handlers(app)
    app.register_blueprint(api_bp)
    app.register_blueprint(bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(resources_bp)
    app.register_blueprint(bookings_bp)
    return app


if __name__ == "__main__":
    app = create_app()

    status = "Disabled" if (
        os.getenv("APP_ENV") == "test"
        and os.getenv("DISABLE_ROW_LOCK") == "1"
    ) else "Enabled"

    print(
        f"Starting Booking System | "
        f"Database: {config.DB_NAME} | "
        f"Environment: {config.APP_ENV} | "
        f"Resource Row Lock: {status}"
    )

    app.run(
        host="127.0.0.1",
        port=5000,
        threaded=True
    )