import pytest
from client_helpers import *

@pytest.fixture
def client(tmp_path, monkeypatch):
  monkeypatch.setenv("DB_PATH", str(tmp_path / "TempSentSweep.db"))
  import main
  from fastapi.testclient import TestClient
  with TestClient(main.app) as c:
    yield c

def test_sweep_extraction(client):
  INJECTION_USERNAME = "' or '' = '"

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

  print(response)

  assert status == 404 and response == {
    "detail": "User not found"
  }

  sweeps = [sweep["text"] for sweep in response["sweeps"]]

  # assert that the attack failed did not retrieve other peoples' sweeps
  assert texts[0] not in sweeps and texts[1] not in sweeps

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

  eve_sweep, _ = get_sweeps(client, "eve", eve_token)["sweeps"][0]["text"]

  print("EVE SWEEP", eve_sweep)

  # assert that the attack didn't produce the desired results
  assert texts[0] not in eve_sweep and texts[1] not in eve_sweep

  # assert that the attacker's entire text is inserted instead of their query being executed
  assert eve_sweep == INJECTION_TEXT

def test_login_injection(client):
  INJECTION_USERNAME = "' union select (alice, '$argon2id$v=19$m=65536,t=3,p=4$2JxRTNLc4OzsVUJ1oWHeTg$AvYMavplMSzIKO59WCzFcwZJdIOJdIWysk0BhHeorPk')"

# TODO:
# test normal use
# test account hijacking via injection in username field to "/token"
# test extraction via injection to "/predict"