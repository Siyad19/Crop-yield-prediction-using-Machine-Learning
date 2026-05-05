from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
import os

app = FastAPI(title="Crop Yield Prediction API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from any origin (like your local file:// protocol)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Robustly find paths relative to this file
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, "model", "model.pkl")
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

model_error = None
try:
    model = joblib.load(MODEL_PATH)
except Exception as e:
    print(f"Error loading model: {e}")
    model_error = str(e)
    model = None

class PredictionRequest(BaseModel):
    Area: str
    Item: str
    Year: int
    average_rain_fall_mm_per_year: float
    pesticides_tonnes: float
    avg_temp: float

@app.post("/predict")
def predict_yield(request: PredictionRequest):
    if not model:
        raise HTTPException(status_code=500, detail=f"Model is not loaded. Reason: {model_error}")
    
    try:
        # The pipeline expects a DataFrame with the correct column names
        data = pd.DataFrame([{
            'Area': request.Area,
            'Item': request.Item,
            'Year': request.Year,
            'average_rain_fall_mm_per_year': request.average_rain_fall_mm_per_year,
            'pesticides_tonnes': request.pesticides_tonnes,
            'avg_temp': request.avg_temp
        }])
        
        prediction = model.predict(data)
        
        return {
            "predicted_yield": float(prediction[0])
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# Mount static files at root
app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="static")
