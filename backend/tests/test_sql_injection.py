import pytest

@pytest.fixture
def client(tmp_path, monkeypatch):
  import main
  from fastapi.testclient import TestClient
  with TestClient(main.app) as c:
    yield c

def test_sweep_extraction(client):
  client.post("/token", data="username=")
  print(r.content)