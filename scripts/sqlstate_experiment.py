import pg8000
from backend.db import connect

def main():
    conn = connect()
    try:
        cursor = conn.cursor()

        try:
            # Hermione already has a confirmed booking
            # for Main Turf tomorrow from 7 PM to 8 PM.
            # This INSERT intentionally overlaps with it.

            cursor.execute(
                """
                INSERT INTO bookings (
                    user_id,
                    resource_id,
                    starts_at,
                    ends_at,
                    status
                )
                VALUES (
                    (SELECT id FROM users
                     WHERE email = 'ron@example.com'),

                    (SELECT id FROM resources
                     WHERE name = 'Main Turf'),

                    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
                     + TIME '19:00') AT TIME ZONE 'Asia/Kolkata',

                    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
                     + TIME '20:00') AT TIME ZONE 'Asia/Kolkata',

                    'confirmed'
                );
                """
            )

            print("Unexpectedly, INSERT succeeded.")

        except Exception as ex:
            print("\n--- Exception Investigation ---")

            print("\n1. Exception type:")
            print(type(ex))

            print("\n2. Exception inheritance hierarchy:")
            print(type(ex).__mro__)

            print("\n3. Exception arguments:")
            print(ex.args)

            print("\n4. PostgreSQL SQLSTATE:")
            if ex.args and isinstance(ex.args[0], dict):
                print(ex.args[0].get("C"))
            else:
                print("SQLSTATE not found in expected format.")

            print("\n5. Is this an IntegrityError?")
            print(isinstance(ex, pg8000.dbapi.IntegrityError))

            print("\n6. Trying another query before rollback:")

            try:
                cursor.execute("SELECT 1;")
                print(cursor.fetchone())

            except Exception as second_ex:
                print("Second exception:", type(second_ex))
                print("Second exception arguments:", second_ex.args)
                print("Second SQLSTATE:", second_ex.args[0].get("C"))
            # A failed SQL statement leaves the transaction aborted.
            conn.rollback()
            print("\nTransaction rolled back.")

        finally:
            cursor.close()

    finally:
        conn.close()


if __name__ == "__main__":
    main()
