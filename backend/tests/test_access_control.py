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
  create_user(client, "matt", "matt@gmail.com", "matt123")
  matt_user = get_user(client, "matt")

  print("USER REGISTERED", matt_user)