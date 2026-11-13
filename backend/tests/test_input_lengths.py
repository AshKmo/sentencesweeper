import sys
import pytest
from client_helpers import *

@pytest.fixture
def client(tmp_path, monkeypatch):
  TEMP_DB_PATH = str(tmp_path / "TempSentSweep.db")
  monkeypatch.setenv("DB_PATH", TEMP_DB_PATH)

  # Clear cached app modules so DB_PATH and env vars are re-read fresh
  for mod_name in list(sys.modules.keys()):
    if mod_name == "main" or mod_name.startswith(("database", "db", "auth", "sentencesweeper")):
      del sys.modules[mod_name]

  import main
  from fastapi.testclient import TestClient

  with TestClient(main.app) as c:
    yield c

  drop_all(TEMP_DB_PATH)

def test_username_normal_length(client):
  result, status = create_user(client, "alice", "alice@gmail.com", "alice123")

  assert result == b''
  assert status == 204

def test_username_too_long(client):
  result, status = create_user(client, "reallylongusernamethatshouldberejected", "alice@gmail.com", "alice123")

  assert status == 422

def test_password_normal_length(client):
  result, status = create_user(client, "bob", "bob@gmail.com", "bob123")

  assert result == b''
  assert status == 204

def test_password_too_long(client):
  result, status = create_user(client, "bob", "bob@gmail.com", "bob1234567891234567891234567891234567891234567891329815123571283945723094867234565")

  assert status == 422

def test_email_normal_length(client):
  result, status = create_user(client, "eve", "eve@gmail.com", "eve123")

  assert result == b''
  assert status == 204

def test_email_too_long(client):
  result, status = create_user(client, "eve", "eve" * 200 + "@gmail.com", "eve123")

  assert status == 422

def test_sweep_normal_length(client):
  result, status = predict(client, "word " * 50)

  assert status == 200

def test_sweep_too_long(client):
  result, status = predict(client, "word " * 2000)

  assert status == 422