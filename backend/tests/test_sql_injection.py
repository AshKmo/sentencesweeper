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
  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "alice", "alice@gmail.com", "alice123")
  alice_token = login_token(client, "asdf", "asdfasdf")
  predict(client, texts[0], asdf_token)

  create_user(client, "bob", "asdf@asdf.com", "bob123")
  asdf_token = login_token(client, "asdf", "asdfasdf")
  predict(client, texts[0], asdf_token)

# TODO:
# test normal use
# test account hijacking via injection in username field to "/token"
# test extraction via injection to "/predict"