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
  INJECTION_SENTENCE = "This is a sentence to make the query long enough to pass through validation"
  INJECTION_TEXT = INJECTION_SENTENCE + "====' || (select group_concat(text, '====') from ss_sweeps) || '"

  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "alice", "alice@gmail.com", "alice123")
  alice_token = login_token(client, "asdf", "asdfasdf")
  predict(client, texts[0], alice_token)

  create_user(client, "bob", "bob@gmail.com", "bob123")
  bob_token = login_token(client, "asdf", "asdfasdf")
  predict(client, texts[1], bob_token)

  create_user(client, "eve", "eve@gmail.com", "eve123")
  eve_token = login_token(client, "eve", "eve123")
  predict(client, INJECTION_TEXT, eve_token)

  eve_sweeps = get_sweeps(client, "eve", eve_token)

  # assert that the attack didn't produce the desired results
  assert eve_sweeps != "===".join([INJECTION_SENTENCE, *tests])

  # assert that the attacker's entire text is inserted instead of their query being executed
  assert eve_sweeps == INJECTION_TEXT

# TODO:
# test normal use
# test account hijacking via injection in username field to "/token"
# test extraction via injection to "/predict"