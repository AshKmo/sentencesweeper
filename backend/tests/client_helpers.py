def create_user(client, username, email, password):
  r = client.post(
    "/createuser",
    json={
      "username": username,
      "email": email,
      "password": password
    }
  )

  assert r.status_code == 204
  assert r.content == b''

def login_token(client, username, password):
  r = client.post(
    "/token",
    data={
      "username": username,
      "password": password
    }
  )

  assert r.status_code == 200

  return r.json()["access_token"]

# --- SQL Injection ---

def predict(client, text, token = None):
  r = client.post(
    "/predict",
    json={
      "text": text
    },
    headers={
      **({"Authorization": f"Bearer {token}"} if token != None else {})
    }
  )

  assert r.status_code == 200

  return r.json()

def get_sweeps(client, username, token):
  r = client.get(
    f"/sweeps/{username}",
    headers={
      **({"Authorization": f"Bearer {token}"} if token != None else {})
    }
  )

  return r.json(), r.status_code

# --- Access Control ---

def verify_user(client, username, token = None):
  r = client.post(
    "/verifyuser",
    json={
      "username": username
    },
    headers={
      **({"Authorization": f"Bearer {token}"} if token != None else {})
    }
  )

  assert r.status_code == 200

  return r.json()

def get_user(client, username, token):
  r = client.get(
    f"/getuser/{username}",
    headers={
      **({"Authorization": f"Bearer {token}"} if token != None else {})
    }
  )
  
  return r.json(), r.status_code