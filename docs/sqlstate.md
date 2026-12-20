# PostgreSQL SQLSTATE Experiment

## Environment
- Database: `booking_dev`
- Python driver: `pg8000`
- Experiment: Trigger an exclusion constraint violation.

## 1. Exception type

```python
<class 'pg8000.exceptions.DatabaseError'>
```

The exclusion constraint violation raises `DatabaseError`, not `IntegrityError`.

## 2. Exception inheritance

```text
DatabaseError
  └── Error
      └── Exception
          └── BaseException
```

## 3. SQLSTATE extraction

```python
error_code = ex.args[0].get("C")
```

Observed result:

```text
23P01
```

Meaning: Exclusion constraint violation.

## 4. IntegrityError experiment

```python
isinstance(ex, pg8000.dbapi.IntegrityError)
```

Observed result:

```text
False
```

Therefore, use `DatabaseError` when handling this pg8000 exception.

## 5. Transaction-aborted experiment

After triggering `23P01`, another query was attempted before rollback.

Observed SQLSTATE:

```text
25P02
```

Meaning: The current transaction is aborted. Commands are ignored until the transaction is rolled back.

## 6. Rollback

```python
conn.rollback()
```

Rollback successfully restored the transaction to a usable state.

## 7. Application implications

- Catch `pg8000.exceptions.DatabaseError`.
- Extract SQLSTATE from `ex.args[0].get("C")`.
- Map `23P01` to HTTP 409 Conflict.
- Map `40P01` (deadlock detected) to HTTP 409 Conflict.
- Roll back failed transactions before returning an error response.
- Re-raise database errors that are not explicitly handled.
