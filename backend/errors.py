from flask import jsonify, g

class ApiError(Exception):
    def __init__(self, status, code, message):
        self.status = status
        self.code = code
        self.message = message


def register_error_handlers(app):

    # Handle our custom application errors
    @app.errorhandler(ApiError)
    def handle_api_error(error):
        conn = g.get("db")

        if conn is not None:
            conn.rollback()
        response = jsonify({
            "error": {
                "code": error.code,
                "message": error.message
            }
        })

        return response, error.status

    # Handle 404 - Route not found
    @app.errorhandler(404)
    def handle_not_found(error):
        return jsonify({
            "error": {
                "code": "NOT_FOUND",
                "message": "The requested resource was not found."
            }
        }), 404

    # Handle 405 - Method not allowed
    @app.errorhandler(405)
    def handle_method_not_allowed(error):
        return jsonify({
            "error": {
                "code": "METHOD_NOT_ALLOWED",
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
                "code": "INTERNAL_SERVER_ERROR",
                "message": "An unexpected server error occurred."
            }
        }), 500