import os
import sqlite3
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from typing import Annotated, Dict, List, Optional
from pathlib import Path

import jwt
from fastapi import FastAPI, Depends, HTTPException, Response, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from jwt.exceptions import InvalidTokenError
from pwdlib import PasswordHash
from pydantic import BaseModel, Field
from sentencesweeper_model.model import MLPModel, load_model, get_model

# --- Configuration & Security Constants ---
SECRET_KEY = os.environ.get("SECRET_KEY", "dummy-secret-key-do-not-use")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
USE_SECURE_QUERY = os.getenv("USE_SECURE_QUERY", "True").lower() == "true"
DISABLE_ACCESS_CONTROL = os.getenv("DISABLE_ACCESS_CONTROL", "False").lower() == "true"

UNEXPECTED_ERROR_MESSAGE = {"detail": "Something went wrong on the server."}

# Tracks the SentSweep.db in the sentencesweeper repository root (one directory above the backend)
REPO_DIR = Path(__file__).resolve().parent.parent
DB_PATH = os.environ.get("DB_PATH", str(REPO_DIR / "SentSweep.db"))

USERNAME_MAX_LENGTH = 32
PASSWORD_MAX_LENGTH = 50

# SentSweep.db tables (ss_users and ss_sweeps) are initialised
def init_db():
  with sqlite3.connect(DB_PATH) as conn:
    conn.execute("""
            CREATE TABLE IF NOT EXISTS ss_users (
                user_id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT NOT NULL UNIQUE,
                email TEXT NOT NULL,
                password TEXT NOT NULL
            )
        """)
    
    conn.execute("""
            CREATE TABLE IF NOT EXISTS ss_sweeps (
                sweep_id INTEGER PRIMARY KEY AUTOINCREMENT,
                date TEXT NOT NULL,
                score REAL NOT NULL,
                text TEXT NOT NULL,
                username TEXT NOT NULL
            )
        """)
    conn.commit()

# --- App and FastAPI Setup ---
@asynccontextmanager
async def lifespan(app: FastAPI):
  init_db()

  model = load_model()
  model.warm_up()

  yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # URL of React application
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Unexpected Error Handling ---

@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    cleaned_errors = []
    for error in exc.errors():
        # Copy the error dict and remove the echoed input payload
        err_copy = error.copy()
        err_copy.pop("input", None)
        cleaned_errors.append(err_copy)

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": cleaned_errors},
    )

@app.exception_handler(Exception)
async def unhandled_error(request: Request, exception: Exception) -> JSONResponse:
    # If an unhandled exception occurs in the endpoint logic, return a friendly error message in a consistent format that the frontend can handle
    return JSONResponse(status_code=500, content=UNEXPECTED_ERROR_MESSAGE)

# --- Password and Database ---

# Password hashing setup; DUMMY_HASH prevents timing attacks on unknown usernames
password_hash = PasswordHash.recommended()
DUMMY_HASH = password_hash.hash("dummypassword")

# OAuth2 schemes for required and optional bearer token authentication
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
optional_oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token", auto_error=False)

# Database is configured
def get_db():
  conn = sqlite3.connect(DB_PATH, check_same_thread=False)
  conn.row_factory = sqlite3.Row
  try:
    yield conn
  finally:
    conn.close()

# Password is verified
def verify_password(plain_password, hashed_password):
    return password_hash.verify(plain_password, hashed_password)

# Password becomes hashed
def get_password_hash(password):
    return password_hash.hash(password)

# --- Pydantic Models ---

# Token Class and Data
class Token(BaseModel):
    access_token: str
    token_type: str

    model_config = {
       "json_schema_extra": {
          "examples": [
             {
                "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJBc2hLbW8iLCJleHAiOjE3OTQ1NTE0NDJ9.yv5ylhehwdRB1Pya5yo13bEvX0Y2q0jgV9TPb-Kec_k",
                "token_type": "bearer"
             }
          ]
       }
    }

class TokenData(BaseModel):
    username: str | None = None

# User Classes with User Request
class User(BaseModel):
  user_id: int
  username: str
  email: str

class UserInDB(User):
  password: str

class CreateUserRequest(BaseModel):
  username: str = Field(
      ...,
      min_length=3,
      max_length=USERNAME_MAX_LENGTH,
      pattern=r"^[a-zA-Z0-9_]+$",
  )
  email: str = Field(
      ...,
      min_length=1,
      max_length=254,
      pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$",
  )
  password: str = Field(
      ...,
      min_length=6,
      max_length=PASSWORD_MAX_LENGTH,
  )

  model_config = {
     "json_schema_extra": {
        "examples": [
           {
              "username": "alice",
              "email": "alice@gmail.com",
              "password": "alice123"
           }
        ]
     }
  }

# Predict Request and Response
class PredictRequest(BaseModel):
  text: str = Field(
      ...,
      min_length=100,
      max_length=10000,
      description="Text submitted to the AI checker (100–10,000 characters).",
  )

  model_config = {
        "json_schema_extra": {
            "examples": [
                {
                "text": "This is a sentence that will hopefully be between 100 and 10,000 characters so that it will pass the backend validation checks."
                }
            ]
        }
    }

class PredictResponse(BaseModel):
  model_version: str
  prob_ai: float
  explainer_base: float
  explainer_values: Dict[str, List[float]]

  model_config = {
     "json_schema_extra": {
        "examples": [
           {
                "model_version": "sentencesweeper-mlp-2026-11-10T09:12:07+00:00-c24ec405",
                "prob_ai": 0.56,
                "explainer_base": 0.42,
                "explainer_values": {
                    "POS_PRP": [
                    0.05,
                    -0.8
                    ],
                    "POS_RB": [
                    0.1,
                    0.03
                    ],
                    "POS_VBP": [
                    0,
                    0.14
                    ],
                    "POS_CC": [
                    0.05,
                    0.25
                    ],
                    "POS_JJ": [
                    0,
                    0.21
                    ],
                    "POS_NNS": [
                    0.1,
                    0.05
                    ],
                    "spelling_rate": [
                    0,
                    0.91
                    ],
                    "dot_point_count": [
                    0,
                    0.3
                    ],
                    "various_mean_word_length": [
                    4.8,
                    -0.1
                    ],
                    "various_whitespace_rate": [
                    0.16535433070866143,
                    0.12
                    ],
                    "various_word_density": [
                    0.6,
                    0.32
                    ]
                }
            }
        ]
     }
  }

# Sweep Item and Response
class SweepItem(BaseModel):
    sweep_id: int
    date: datetime
    text: str
    ai_confidence: float
    username: str

class SweepsResponse(BaseModel):
    sweeps: list[SweepItem]

# Tested Item for Model Metrics
class TestResultItem(BaseModel):
    label: int
    prob_ai: float

class ModelMetricsResponse(BaseModel):
    test_results: List[TestResultItem]

    model_config = {
        "json_schema_extra": {
            "examples": [
               {
                  "test_results": [
                        {
                            "label": 1,
                            "prob_ai": 0.95
                        },
                        {
                            "label": 0,
                            "prob_ai": 0.42
                        }
                    ]
               }
            ]
        }
    }

class IntroductoryRouteResponse(BaseModel):
   message: str

   model_config = {
        "json_schema_extra": {
           "examples": [
              {
                 "message": "Welcome to the SentenceSweeper API"
              }
           ]
        }
   }

ModelDep = Annotated[MLPModel, Depends(get_model)]

# --- Database & Authentication Helpers ---

# Gets a user from the database
def get_user(db: sqlite3.Connection, username: str) -> Optional[UserInDB]:
  
  if USE_SECURE_QUERY:
    row = db.execute(
        "SELECT user_id, username, email, password FROM ss_users WHERE username = ?",
        (username,)
    ).fetchone()
  else:
    row = db.execute(
        f"SELECT user_id, username, email, password FROM ss_users WHERE username = '{username}'"
    ).fetchone()

  if row:
    return UserInDB(**dict(row))
  return None

# Authenticates the user
def authenticate_user(db: sqlite3.Connection, username: str, password: str):
    user = get_user(db, username) if username else None
    if not user:
        verify_password(password, DUMMY_HASH)
        return False
    if not verify_password(password, user.password):
        return False
    return user

# Creates an access token 
def create_access_token(data: dict, expires_delta: timedelta | None = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# Gets details of a registered current user
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)], db: Annotated[sqlite3.Connection, Depends(get_db)]):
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
    user = get_user(db, username=token_data.username)
    if user is None:
        raise credentials_exception
    return user

# Gets details of a optional current user
async def get_optional_current_user(token: Annotated[Optional[str], Depends(optional_oauth2_scheme)], db: Annotated[sqlite3.Connection, Depends(get_db)]) -> Optional[User]:
  if not token:
    return None
  try:
    return await get_current_user(token=token, db=db)
  except HTTPException:
    return None

# --- Routes / API Endpoint ---

# Introductory route with welcome message
@app.get("/", response_model=IntroductoryRouteResponse, summary = "Introductory route", description = "Route with an introductory message")
async def root():
    return IntroductoryRouteResponse(message="Welcome to the SentenceSweeper API")

# Creates a user and adds the input to the database
@app.post("/createuser", status_code=status.HTTP_204_NO_CONTENT, summary = "Create a user", description = "Create a user with a username, email and password")
def create_user(payload: CreateUserRequest, db: Annotated[sqlite3.Connection, Depends(get_db)]):

  if USE_SECURE_QUERY:
    existing = db.execute("SELECT 1 FROM ss_users WHERE username = ?", (payload.username,)).fetchone()
  else:
    existing = db.execute(f"SELECT 1 FROM ss_users WHERE username = '{payload.username}'").fetchone()

  if existing:
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="Username is already taken",
    )
  hashed_password = get_password_hash(payload.password)
  try:
    if USE_SECURE_QUERY:
        db.execute("INSERT INTO ss_users (username, email, password) VALUES (?, ?, ?)", (payload.username, payload.email, hashed_password))
    else:
        db.execute(f"INSERT INTO ss_users (username, email, password) VALUES ('{payload.username}', '{payload.email}', '{hashed_password}')")

    db.commit()
  except sqlite3.IntegrityError:
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="Username is already taken",
    )
  return Response(status_code=status.HTTP_204_NO_CONTENT)

# Creates a token based on username feedback
@app.post("/token", response_model=Token, summary = "Access token", description = "Create / Login for an access token")
async def login_for_access_token(form_data: Annotated[OAuth2PasswordRequestForm, Depends()], db: Annotated[sqlite3.Connection, Depends(get_db)]) -> Token:
    # throw away the username if it is too long
    username_too_long = len(form_data.username) > USERNAME_MAX_LENGTH

    # throw away the password if it is too long
    password_too_long = len(form_data.password) > PASSWORD_MAX_LENGTH

    user = authenticate_user(db, "" if username_too_long else form_data.username, "" if password_too_long else form_data.password)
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

# Predicts a sweep response
@app.post("/predict", response_model=PredictResponse, summary = "Predicted sweep", description = "Predict a sweep response")
def predict(payload: PredictRequest, current_user: Annotated[Optional[User], Depends(get_optional_current_user)], db: Annotated[sqlite3.Connection, Depends(get_db)], model: ModelDep):
    prediction = model.predict(payload.text)

    if current_user:
        if USE_SECURE_QUERY:
           db.execute("INSERT INTO ss_sweeps (date, score, text, username) VALUES (?, ?, ?, ?)", (datetime.now(timezone.utc).isoformat(), prediction["ai"], payload.text, current_user.username))
        else:
            db.execute(f"INSERT INTO ss_sweeps (date, score, text, username) VALUES ('{datetime.now(timezone.utc).isoformat()}', {prediction['ai']}, '{payload.text}', '{current_user.username}')")

        db.commit()

    return PredictResponse(
        model_version=model.version,
        prob_ai=prediction["ai"],
        explainer_base=prediction["explainer_base"],
        explainer_values=prediction["explainer_values"],
    )

# Gets all the sweeps in a user's account
@app.get("/sweeps/{user_id}", response_model=SweepsResponse, summary = "Get a sweep", description = "Get a sweep that is stored in a user's account")
async def get_user_sweeps(
    user_id: str,
    current_user: Annotated[User, Depends(get_current_user)],
    db: Annotated[sqlite3.Connection, Depends(get_db)],
):
    target_user = get_user(db, user_id)
    if not target_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    if not DISABLE_ACCESS_CONTROL and current_user.username != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view these sweeps.",
        )

    if USE_SECURE_QUERY:
        rows = db.execute("SELECT sweep_id, date, text, score AS ai_confidence, username FROM ss_sweeps WHERE username = ? ORDER BY sweep_id DESC", (user_id,)).fetchall()
    else:
        rows = db.execute(f"select sweep_id, date, text, score AS ai_confidence, username FROM ss_sweeps WHERE username = '{user_id}' ORDER BY sweep_id DESC").fetchall()

    return {"sweeps": [dict(row) for row in rows]}

# Models results into a graphed format
@app.get("/modelmetrics", response_model=ModelMetricsResponse, summary = "Model metrics and performance", description = "Returns results from a random test split on 2,000 entries for calculating the model's performance metrics in the threshold explorer chart")
def get_model_metrics(model: ModelDep):
    metrics = model.metrics
    if isinstance(metrics, dict) and "test_results" in metrics:
        return metrics
    return ModelMetricsResponse(test_results = metrics)

# test the backend's ability to handle unexpected failures using the error handler above
@app.get("/fail", status_code=status.HTTP_204_NO_CONTENT, summary = "Cause a failure on the backend", description = "This endpoint takes no parameters but will always fail. This is useful for testing the backend's default error handling.")
def deliberate_fail():
    {}["this doesn't exist in the dictionary"]
    return Response(status_code=status.HTTP_204_NO_CONTENT)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)