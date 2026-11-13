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

def test_cors_allows_frontend(client):
  ok = client.options("/", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "GET"})

  assert ok.headers.get("access-control-allow-origin") == "http://localhost:3000"

def test_cors_denies_non_frontend(client):
  other = client.options("/", headers={"Origin": "http://evil.example", "Access-Control-Request-Method": "GET"})

  assert "access-control-allow-origin" not in other.headers