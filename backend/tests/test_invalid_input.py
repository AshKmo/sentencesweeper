import sys
import pytest
from client_helpers import *

DISABLE_SECURITY = False

@pytest.fixture
def client(tmp_path, monkeypatch):
  TEMP_DB_PATH = str(tmp_path / "TempSentSweep.db")
  monkeypatch.setenv("DB_PATH", TEMP_DB_PATH)

  if DISABLE_SECURITY:
    monkeypatch.setenv("USE_SECURE_QUERY", "false") # disable SQL injection protections
    monkeypatch.setenv("DISABLE_ACCESS_CONTROL", "true") # disable user data access control protections

  # Clear cached app modules so DB_PATH and env vars are re-read fresh
  for mod_name in list(sys.modules.keys()):
    if mod_name == "main" or mod_name.startswith(("database", "db", "auth", "sentencesweeper")):
      del sys.modules[mod_name]

  import main
  from fastapi.testclient import TestClient

  with TestClient(main.app) as c:
    yield c

  drop_all(TEMP_DB_PATH)

# test a valid account and ensure the server accepts it
def test_valid_account(client):
  result, status = create_user(client, "alice", "alice@gmail.com", "password")

  assert status == 204
  assert result == b''

# introduce invalid characters into the username and ensure the server rejects it
def test_invalid_username(client):
  result, status = create_user(client, "al ice$", "alice@gmail.com", "password")

  assert status == 422

# introduce invalid characters into the email address and ensure the server rejects it
def test_invalid_email(client):
  result, status = create_user(client, "alice", "@ alice @ gmail..com", "password")

  assert status == 422

# test that predictions that are too short are rejected
def test_too_short_predict(client):
  result, status = predict(client, "This is a short sentence.")

  assert status == 422