import os
from datetime import datetime, timedelta, timezone
from typing import Annotated, Dict, List, Optional

import jwt
from fastapi import FastAPI, Cookie, Depends, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from sentencesweeper_model.model import MLPModel
import sqlite3

SECRET_KEY = os.environ.get("SECRET_KEY", "dummy-secret-key-do-not-use")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
DISABLE_ACCESS_CONTROL = False

con = sqlite3.connect("SentSweep.db")
cur = con.cursor()

# fake_users_db = {
    # "johncitizen": {
        # "username": "johncitizen",
        # "email": "johncitizen@example.com",
        # "hashed_password": "$argon2id$v=19$m=65536,t=3,p=4$wagCPXjifgvUFBzq4hqe3w$CYaIb8sB+wtD+Vu/P4uod1+Qof8h+1g7bbDlBID48Rc",
        # "disabled": False,
    # }
# }

# fake_sweeps_db = {
    # "johncitizen": [
        # {
            # "date": "2026-01-01T12:34:56Z",
            # "text": "This is a sentence submitted to the AI checker.",
            # "ai_confidence": 0.9
        # }
    # ]
# }

class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: str | None = None

password_hash = PasswordHash.recommended()

DUMMY_HASH = password_hash.hash("dummypassword")

app = FastAPI()

def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

def get_password_hash(password):
    return password_hash.hash(password)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
optional_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # URL of React application
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class User(BaseModel):
    username: str
    email: str | None = None
    disabled: bool | None = None

class PredictRequest(BaseModel):
  text: str = Field(
      ...,
      min_length=100,
      max_length=10000,
      description="Text submitted to the AI checker (100–10,000 characters).",
  )

class PredictResponse(BaseModel):
  model_version: str
  prob_ai: float
  explainer_base: float
  explainer_values: Dict[str, List[float]]

class Sweep(BaseModel):
    text: str

class SweepItem(BaseModel):
    date: datetime
    text: str
    ai_confidence: float

class SweepsResponse(BaseModel):
    sweeps: list[SweepItem]

class UserInDB(User):
    hashed_password: str

class LoginRequest(BaseModel):
    username: str
    password: str

def get_user(db, username: str):
    if username in db:
        user_dict = db[username]
        return UserInDB(**user_dict)

def authenticate_user(fake_db, username: str, password: str):
    user = get_user(fake_db, username)
    if not user:
        verify_password(password, DUMMY_HASH)
        return False
    if not verify_password(password, user.hashed_password):
        return False
    return user

# Initialize the model
model = MLPModel()

@app.get("/")
async def root():
    return {"message": "Welcome to the SentenceSweeper API"}

def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        if username is None:
            raise credentials_exception
        token_data = TokenData(username=username)
    except InvalidTokenError:
        raise credentials_exception
    user = get_user(fake_users_db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

async def get_current_active_user(current_user: Annotated[User, Depends(get_current_user)]):
    if current_user.disabled:
        raise HTTPException(status_code=400, detail="Inactive user")
    return current_user

async def get_optional_current_user(token: Annotated[Optional[str], Depends(optional_oauth2_scheme)]) -> Optional[User]:
  if not token:
    return None
  try:
    return await get_current_user(token)
  except HTTPException:
    return None

# @app.get("/predict/{text_segment}")
# async def predict(text_segment: str):
    # classification = model.predict(text_segment)["ai"]
    # return {"prob_ai": classification}

@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest, current_user: Annotated[Optional[User], Depends(get_optional_current_user)]):
  if current_user:
    pass

  prediction = model.predict(payload.text)

  return PredictResponse(
      model_version=model.version,
      prob_ai=prediction["ai"],
      explainer_base=prediction["explainer_base"],
      explainer_values=prediction["explainer_values"],
  )

# @app.get("/mydetails/")
# async def get_details(cookies : Annotated[Cookies, Cookie()]):
    # return cookies

@app.post("/token")
async def login_for_access_token(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
) -> Token:
    user = authenticate_user(fake_users_db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return Token(access_token=access_token, token_type="bearer")

# @app.get("/users/me/")
# async def read_users_me(current_user: Annotated[User, Depends(get_current_active_user)]) -> User:
    # return current_user

# user_id is automatically set when the user logins
@app.get("/sweeps/{user_id}", response_model=SweepsResponse)
async def get_user_sweeps(
    user_id: str,
    current_user: Annotated[User, Depends(get_current_active_user)]
):
    if user_id not in fake_users_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    if not DISABLE_ACCESS_CONTROL:
        if current_user.username != user_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to view these sweeps."
            )    
    sweeps_list = fake_sweeps_db.get(user_id, [])
    return {"sweeps": sweeps_list}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)