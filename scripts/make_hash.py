
import sys
from werkzeug.security import generate_password_hash, check_password_hash

password = sys.argv[1]

hashed_password = generate_password_hash(
    password,
    method="scrypt",
    salt_length=16
)

print("Generated hash:", hashed_password)

is_valid = check_password_hash(hashed_password, password)

print("Password verification:", is_valid)
