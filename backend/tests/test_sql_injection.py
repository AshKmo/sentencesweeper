import sys
import pytest
from client_helpers import *

DISABLE_SECURITY = False

@pytest.fixture
def client(tmp_path, monkeypatch):
  TEMP_DB_PATH = str(tmp_path / "TempSentSweep.db")
  monkeypatch.setenv("DB_PATH", TEMP_DB_PATH)

  if not DISABLE_SECURITY:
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

def test_normal_sweeps(client):
  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "alice", "alice@gmail.com", "alice123")
  alice_token = login_token(client, "alice", "alice123")
  predict(client, texts[0], alice_token)

  create_user(client, "bob", "bob@gmail.com", "bob123")
  bob_token = login_token(client, "bob", "bob123")
  predict(client, texts[1], bob_token)

  response, status = get_sweeps(client, "alice", bob_token)
  assert len(response["sweeps"]) == 1
  assert response["sweeps"][0]["text"] == texts[0]

  response, status = get_sweeps(client, "bob", bob_token)
  assert len(response["sweeps"]) == 1
  assert response["sweeps"][0]["text"] == texts[1]

def test_sweep_extraction(client):
  INJECTION_USERNAME = "'%20or%20''%20%3D%20'"

  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "alice", "alice@gmail.com", "alice123")
  alice_token = login_token(client, "alice", "alice123")
  predict(client, texts[0], alice_token)

  create_user(client, "bob", "bob@gmail.com", "bob123")
  bob_token = login_token(client, "bob", "bob123")
  predict(client, texts[1], bob_token)

  create_user(client, "eve", "eve@gmail.com", "eve123")
  eve_token = login_token(client, "eve", "eve123")

  response, status = get_sweeps(client, INJECTION_USERNAME, eve_token)

  # if the request was somehow successful, assert that no rows from other users were found
  if status == 200:
    sweeps = [sweep["text"] for sweep in response["sweeps"]]

    # assert that the attack failed did not retrieve other peoples' sweeps
    assert texts[0] not in sweeps and texts[1] not in sweeps

  # assert that the malicious input was rejected
  assert status == 404 and response == {
    "detail": "User not found"
  }

def test_sweep_extraction_modified(client):
  INJECTION_SENTENCE = "This is a sentence to make the query long enough to pass through validation"
  INJECTION_TEXT = INJECTION_SENTENCE + "====' || (select group_concat(text, '====') from ss_sweeps) || '"

  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "alice", "alice@gmail.com", "alice123")
  alice_token = login_token(client, "alice", "alice123")
  predict(client, texts[0], alice_token)

  create_user(client, "bob", "bob@gmail.com", "bob123")
  bob_token = login_token(client, "bob", "bob123")
  predict(client, texts[1], bob_token)

  create_user(client, "eve", "eve@gmail.com", "eve123")
  eve_token = login_token(client, "eve", "eve123")
  predict(client, INJECTION_TEXT, eve_token)

  eve_sweep, _ = get_sweeps(client, "eve", eve_token)

  eve_sweep = eve_sweep["sweeps"][0]["text"]

  # assert that the attack results don't contain other users' sweeps
  assert texts[0] not in eve_sweep and texts[1] not in eve_sweep

  # Assert that the attacker's string was stored literally as text
  assert eve_sweep == INJECTION_TEXT