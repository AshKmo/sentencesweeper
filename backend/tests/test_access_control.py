import pytest
from client_helpers import *

@pytest.fixture
def client(tmp_path, monkeypatch):
  monkeypatch.setenv("DB_PATH", str(tmp_path / "TempSentSweep.db"))
  import main
  from fastapi.testclient import TestClient
  with TestClient(main.app) as c:
    yield c

def test_access_control(client):
  texts = [
    "example " * 20,
    "test " * 20,
  ]

  create_user(client, "matt", "matt@gmail.com", "matt123")
  get_user(client, "matt")