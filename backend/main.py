from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import io
# Import your analytics modules (we'll build these later)
# from ml_engine import RetailModeler 

app = FastAPI()

# Allow React to talk to Python (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # The address of your frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"status": "Retail Analytics API is running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    """
    Real backend processing: Reads the file into Pandas/Spark
    """
    contents = await file.read()
    df = pd.read_csv(io.BytesIO(contents))

    # Here you would trigger your PySpark pipeline or ML models
    # For now, just return stats to prove it works
    return {
        "filename": file.filename,
        "rows": len(df),
        "columns": list(df.columns),
        "message": "File processed successfully by Python Backend"
    }

# Endpoint to get forecast data (replacing the MOCK_FORECAST)
@app.get("/api/forecast")
def get_forecast():
    # logic to run Prophet model would go here
    return {"data": "Real forecast data would go here"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)