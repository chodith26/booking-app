from flask import jsonify, g

class ApiError(Exception):
    def __init__(self, status, code, message, detected_by = None):
        self.status = status
        self.code = code
        self.message = message
        self.detected_by = detected_by


def register_error_handlers(app):

    # Handle our custom application errors
    @app.errorhandler(ApiError)
    def handle_api_error(error):
        conn = g.get("db")

        if conn is not None:
            conn.rollback()

        # Step 1: Create the basic error response
        error_data = {
            "code": error.code,
            "message": error.message
        }

        # Step 2: Add detected_by only when it has a value
        if error.detected_by is not None:
            error_data["detected_by"] = error.detected_by

        # Step 3: Convert the dictionary into JSON
        response = jsonify({
            "error": error_data
        })

        # Step 4: Return the response with its HTTP status
        return response, error.status


    # Handle 404 - Route not found
    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify({
            "error": {
                "code": "not_found",
                "message": "The requested resource was not found."
            }
        }), 404

    # Handle 405 - Method not allowed
    @app.errorhandler(405)
    def handle_method_not_allowed(error):
        return jsonify({
            "error": {
                "code": "method_not_allowed",
                "message": "The HTTP method is not allowed for this resource."
            }
        }), 405

    # Handle 500 - Internal server error
    @app.errorhandler(500)
    def handle_internal_error(error):
        conn = g.get("db")

        if conn is not None:
            conn.rollback()

        return jsonify({
            "error": {
                "code": "internal_server_error",
                "message": "An unexpected server error occurred."
            }
        }), 500