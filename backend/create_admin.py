"""Create an administrator using an interactive password prompt."""

import getpass
import re
import secrets
import hashlib

from database import execute, fetch_one


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    iterations = 310_000
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, iterations)
    return f"pbkdf2_sha256${iterations}${salt.hex()}${digest.hex()}"


def main() -> None:
    email = input("Administrator email: ").strip().lower()
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email):
        raise SystemExit("Enter a valid email address.")
    if fetch_one("SELECT id FROM users WHERE LOWER(email) = %s", (email,)):
        raise SystemExit("That email already exists. No account was changed.")
    password = getpass.getpass("Administrator password (12+ characters): ")
    confirm = getpass.getpass("Confirm password: ")
    if password != confirm or len(password) < 12:
        raise SystemExit("Passwords must match and contain at least 12 characters.")
    execute(
        "INSERT INTO users (email, password, password_hash, role, status) VALUES (%s, NULL, %s, 'admin', 'active')",
        (email, hash_password(password)),
    )
    print("Administrator account created.")


if __name__ == "__main__":
    main()
