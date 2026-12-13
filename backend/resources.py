from flask import Blueprint
from backend.auth import login_required
from backend.db import get_db, fetch_all, fetch_one
from backend.errors import ApiError

resources_bp = Blueprint(
    "resources_bp",
    __name__,
    url_prefix="/api/resources"
)


@resources_bp.route("/", methods=["GET"])
@login_required
def resources():

    # 1. Get database connection
    conn = get_db()

    # 2. Fetch all active resources
    resources_list = fetch_all(
        conn,
        """
        SELECT id, name, kind, description,
               opens_at, closes_at, is_active
        FROM resources
        WHERE is_active = TRUE
        ORDER BY id;
        """
    )

    # 3. Format opening and closing hours
    for resource in resources_list:
        resource["opens_at"] = resource["opens_at"].strftime("%H:%M")
        resource["closes_at"] = resource["closes_at"].strftime("%H:%M")

    # 4. Return JSON response
    return {"resources": resources_list}, 200

@resources_bp.route("/<int:resource_id>", methods=["GET"])
@login_required
def get_resource(resource_id):
    # 1. Get database connection
    conn = get_db()

    # 2. Fetch one active resource using its ID
    resource = fetch_one(
        conn,
        """
        SELECT id, name, kind, description, opens_at, closes_at, is_active
        FROM resources
        WHERE id = %s AND is_active = TRUE;
        """,
        (resource_id,)
    )

    # 3. Check whether the resource exists
    if resource is None:
        raise ApiError(
            404,
            "RESOURCE_NOT_FOUND",
            "Resource not found."
        )

    # 4. Format opening and closing times
    resource["opens_at"] = resource["opens_at"].strftime("%H:%M")
    resource["closes_at"] = resource["closes_at"].strftime("%H:%M")

    # 5. Return resource details
    return {"resource": resource}, 200