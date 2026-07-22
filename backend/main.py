from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import datetime

app = FastAPI()

# CORS setup taaki frontend (HTML) is API ko block na kare
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/predict/{city}")
async def get_aqi_forecast(city: str):
    """
    Yeh endpoint 24 ghante ka AQI forecast generate karta hai.
    Base AQI city ke hisaab se set kiya gaya hai.
    """
    base_aqi = {"delhi": 300, "mumbai": 150, "bengaluru": 80}.get(city.lower(), 100)
    
    # 24 hours ke liye time-series data simulate karna (trend + random noise)
    np.random.seed(42) # Consistent results ke liye
    time_labels = [(datetime.datetime.now() + datetime.timedelta(hours=i)).strftime("%H:%00") for i in range(24)]
    
    # Simulate a diurnal curve (AQI rises at night/early morning, drops in afternoon)
    trend = np.sin(np.linspace(0, 2 * np.pi, 24)) * 30 
    noise = np.random.normal(0, 10, 24)
    predictions = np.clip(base_aqi + trend + noise, 0, 500).astype(int).tolist()

    return {
        "city": city,
        "forecast_hours": time_labels,
        "predicted_aqi": predictions
    }