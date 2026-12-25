from flask import g
import pg8000.dbapi
import ssl
from backend.config import (
    DB_HOST,
    DB_PORT,
    DB_NAME,
    DB_USER,
    DB_PASSWORD,
    DB_SSL
)

def connect():
    connection_args = {
        "user": DB_USER,
        "password": DB_PASSWORD,
        "host": DB_HOST,
        "port": DB_PORT,
        "database": DB_NAME
    }

    if DB_SSL == "1":
        connection_args["ssl_context"] = ssl.create_default_context()

    conn = pg8000.dbapi.connect(**connection_args)
    return conn

def get_db():
    if "db" not in g:
        g.db = connect()

    return g.db

def close_db(error=None):
    db = g.pop("db", None)

    if db is not None:
        db.close()

def fetch_all(conn, sql, params=()):
    cur = conn.cursor()
    try:
        cur.execute(sql, params)
        rows = cur.fetchall()
        columns = [column[0] for column in cur.description]
        result = [
            dict(zip(columns, row))
            for row in rows
        ]
        return result
    finally:
        cur.close()

def fetch_one(conn, sql, params=()):
    cur = conn.cursor()
    try:
        cur.execute(sql, params)
        row = cur.fetchone()
        if row is None:
            return None
        columns = [column[0] for column in cur.description]
        result = dict(zip(columns, row))
        return result
    finally:
        cur.close()


def execute(conn, sql, params=()):
    cur = conn.cursor()
    try:
        cur.execute(sql, params)
        return cur.rowcount
    finally:
        cur.close()
