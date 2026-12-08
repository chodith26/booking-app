# from backend.db import connect, fetch_all, fetch_one, execute
# conn = connect()
# try:
#     resources = fetch_all(
#         conn,
#         """
#         SELECT id, name, kind, opens_at, closes_at
#         FROM resources
#         ORDER BY id;
#         """
#     )
#     print("ALL RESOURCES:")

#     for resource in resources:
#         print(resource)
#     if resources:
#         print("\nType of opens_at:", type(resources[0]["opens_at"]))

#     booking = fetch_one(
#         conn,
#         """
#         SELECT id, starts_at, ends_at
#         FROM bookings
#         ORDER BY id
#         LIMIT 1;
#         """
#     )

#     print("\nFIRST BOOKING:")
#     print(booking)

#     if booking:
#         print("\nType of starts_at:", type(booking["starts_at"]))
#         print("Timezone information:", booking["starts_at"].tzinfo)

# finally:
#     conn.close()

#-----------
# 1st time
#-----------
# from backend.db import connect, execute

# conn = connect()

# try:
#     rows = execute(
#         conn,
#         """
#         INSERT INTO users (name, email, password_hash)
#         VALUES (%s, %s, %s);
#         """,
#         ("Test User", "uncommitted_test@example.com", "dummy_hash")
#     )

#     print("Rows inserted:", rows)

# finally:
#     conn.close()

#-----------
# 2nd time
#-----------

# from backend.db import connect, execute

# conn = connect()

# try:
#     rows = execute(
#         conn,
#         """
#         INSERT INTO users (name, email, password_hash)
#         VALUES (%s, %s, %s);
#         """,
#         ("Committed Test User", "committed_test@example.com", "dummy_hash")
#     )

#     print("Rows inserted:", rows)

#     # Permanently save the transaction
#     conn.commit()

#     print("Transaction committed successfully!")

# finally:
#     conn.close()


#-----------
# 3rd time
#-----------

from backend.db import connect, execute, fetch_all

conn = connect()

try:
    # First query: deliberately violate the UNIQUE email constraint
    try:
        execute(
            conn,
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (%s, %s, %s);
            """,
            ("Test User", "demo@example.com", "dummy_hash")
        )

    except Exception as error:
        print("First error:", error)
        print("The transaction is now in an aborted state.")

    # Second query: attempt another operation without rollback
    try:
        users = fetch_all(
            conn,
            "SELECT id, name FROM users;"
        )

        print(users)

    except Exception as error:
        print("\nSecond error:", error)
        print("SQLSTATE:", getattr(error, "sqlstate", None))

finally:
    # Clear the failed transaction
    conn.rollback()
    conn.close()
