from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sentencesweeper_model.model import MLPModel

app = FastAPI()

# Add CORS middleware
app.add_middleware(
CORSMiddleware,
    allow_origins=["http://localhost:3000"], # URL of React application
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the model
model = MLPModel()

@app.get("/")
async def root():
    return {"message": "Welcome to the SentenceSweeper API"}

@app.get("/predict/{text_segment}")
async def predict(text_segment: str):
    classification = model.predict(text_segment)["ai"]
    return {"prob_ai": classification}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)