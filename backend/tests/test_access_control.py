import pytest
from client_helpers import *

DISABLE_SECURITY = False

@pytest.fixture(scope="module")
def client(tmp_path_factory, monkeypatch):
  db_file = tmp_path_factory.mktemp("data") / "TempSentSweep.db"

  if DISABLE_SECURITY:
      monkeypatch.setenv("USE_SECURE_QUERY", "false") # disable SQL injection protections
      monkeypatch.setenv("DISABLE_ACCESS_CONTROL", "true") # disable user data access control protections

  import os
  os.environ["DB_PATH"] = str(db_file)
  import main
  from fastapi.testclient import TestClient
  with TestClient(main.app) as c:
    yield c

@pytest.fixture(scope="module")
def setup_users(client):
  texts = [
    "ryan secret sweep " * 10,
    "kate secret sweep " * 10,
  ]

  create_user(client, "ryan", "ryan@gmail.com", "ryan123")
  ryan_token = login_token(client, "ryan", "ryan123")
  predict(client, texts[0], ryan_token)

  create_user(client, "kate", "kate@gmail.com", "kate123")
  kate_token = login_token(client, "kate", "kate123")
  predict(client, texts[1], kate_token)

  create_user(client, "jin", "jin@gmail.com", "jin123")
  jin_token = login_token(client, "jin", "jin123")

  return {
    "ryan_token": ryan_token,
    "kate_token": kate_token,
    "jin_token": jin_token,
    "texts": texts,
  }

def test_normal_authorized_access(client, setup_users):
  # Users should be able to access their own sweeps
  response, status = get_sweeps(client, "ryan", setup_users["ryan_token"])
  assert status == 200
  sweeps = [sweep["text"] for sweep in response["sweeps"]]
  assert setup_users["texts"][0] in sweeps

def test_horizontal_privilege_escalation_read(client, setup_users):
  # Jin tries to read Ryan's sweeps using his valid token (IDOR)
  response, status = get_sweeps(client, "ryan", setup_users["jin_token"])

  # Should fail with 403 Forbidden (or 404 if masking resource existence)
  assert status in (403, 404)
  assert "sweeps" not in response

def test_unauthenticated_access(client, setup_users):
  # Trying to read sweeps without a token or with an invalid token
  response, status = get_sweeps(client, "ryan", token="invalid_or_empty_token")
  assert status == 401

def test_unauthenticated_predict(client, setup_users):
  guest_text = "guest unauthorized text " * 10
  response = client.post("/predict", json={"text": guest_text})
  assert response.status_code == 200

  # Verify the guest prediction was not saved to Ryan's account
  sweeps_resp, status = get_sweeps(client, "ryan", setup_users["ryan_token"])
  assert status == 200
  saved_texts = [s["text"] for s in sweeps_resp["sweeps"]]
  assert guest_text not in saved_texts