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
  INJECTION_USERNAME = "' or '' = '"

  create_user(client, "matt", "matt@gmail.com", "matt123")
  matt_token = login_token(client, "matt", "matt123")
  verify_user(client, INJECTION_USERNAME, matt_token)
  
  response, status = get_user(client, INJECTION_USERNAME, matt_token)

  print(response)

  # assert that the user was actually found
  assert status == 404 and response == {
    "detail": "User not found"
  }