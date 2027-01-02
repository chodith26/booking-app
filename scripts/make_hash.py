from getpass import getpass
from werkzeug.security import generate_password_hash, check_password_hash

password = getpass("Enter new admin password: ")

hashed_password = generate_password_hash(
    password,
    method="scrypt",
    salt_length=16
)

print("\nGenerated hash:")
print(hashed_password)

is_valid = check_password_hash(hashed_password, password)

print("\nPassword verification:", is_valid)