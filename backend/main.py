import os
import uuid
import pandas as pd  # type: ignore
import io
import json
from fastapi import FastAPI, UploadFile, File, HTTPException, Query, Response  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
from fastapi.responses import FileResponse  # type: ignore
from sqlalchemy import create_engine, Column, Integer, String, Float, JSON  # type: ignore
from sqlalchemy.orm import declarative_base, sessionmaker  # type: ignore

from utils.analyzer import DataAnalyzer  # type: ignore
from utils.cleaner import DataCleaner  # type: ignore

app = FastAPI(title="Data Quality Checker API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "../data/uploads"
CLEANED_DIR = "../data/cleaned"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(CLEANED_DIR, exist_ok=True)

import os
from dotenv import load_dotenv  # type: ignore

load_dotenv()

# Database Setup
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///../data/quality_results.db")

if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), index=True)
    original_name = Column(String(255))
    score_before = Column(Float)
    score_after = Column(Float)
    metrics_json = Column(JSON)

Base.metadata.create_all(bind=engine)

def save_results_to_db(data):
    db = SessionLocal()
    try:
        db_record = AnalysisResult(
            filename=data["filename"],  # type: ignore
            original_name=data.get("original_name", data["filename"]),  # type: ignore
            score_before=data["score_before"],  # type: ignore
            score_after=data["score_after"],  # type: ignore
            metrics_json=data  # type: ignore
        )
        db.add(db_record)
        db.commit()
        db.refresh(db_record)
        return db_record
    finally:
        db.close()

@app.get("/")
def read_root():
    return {"status": "API is running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    file_id = f"{uuid.uuid4()}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, file_id)
    
    try:
        content = await file.read()
        with open(file_path, "wb") as f:
            f.write(content)
            
        # Optional: return high-level profile data
        df = pd.read_csv(file_path)
        
        # Build Data Profile
        data_types = df.dtypes.astype(str).to_dict()
        columns = df.columns.tolist()
        
        return {
            "filename": file_id,
            "original_name": file.filename,
            "profile": {
                "total_rows": len(df),
                "total_columns": len(df.columns),
                "columns": columns,
                "data_types": data_types
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analyze")
def analyze_file(filename: str = Query(...)):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found. Please upload again.")
        
    try:
        df = pd.read_csv(file_path)
        analyzer = DataAnalyzer(df)
        before_metrics = analyzer.run_full_analysis()
        
        return {
            "before": before_metrics,
            "score_before": before_metrics["quality_score"]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/clean")
def clean_file(filename: str = Query(...)):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found. Please upload again.")
        
    try:
        df = pd.read_csv(file_path)
        
        # Original metrics
        analyzer = DataAnalyzer(df)
        before_metrics = analyzer.run_full_analysis()
        
        # Clean
        cleaner = DataCleaner(df)
        cleaned_df = cleaner.clean_data(
            drop_duplicates=True, 
            cap_outliers=True, 
            outlier_cols=analyzer.get_numeric_columns(),
            fill_missing=True,
            drop_anomalies=True
        )
        
        # After metrics
        after_analyzer = DataAnalyzer(cleaned_df)
        after_metrics = after_analyzer.run_full_analysis()
        
        comparison = {
            "missing": before_metrics["missing"] - after_metrics["missing"],
            "duplicates": before_metrics["duplicates"] - after_metrics["duplicates"],
            "outliers": before_metrics["outliers"] - after_metrics["outliers"],
            "anomalies": before_metrics["anomalies"] - after_metrics["anomalies"],
        }
        
        response_data = {
            "filename": filename,
            "original_name": df.columns.name or filename,
            "before": before_metrics,
            "after": after_metrics,
            "comparison": comparison,
            "score_before": before_metrics["quality_score"],
            "score_after": after_metrics["quality_score"]
        }
        
        # Save to SQLite DB
        save_results_to_db(response_data)
        
        # Save cleaned file
        cleaned_path = os.path.join(CLEANED_DIR, f"cleaned_{filename}")
        cleaned_df.to_csv(cleaned_path, index=False)
        
        # Generate JSON Download Payload
        json_path = os.path.join(CLEANED_DIR, f"report_{filename}.json")
        with open(json_path, 'w') as f:
            json.dump(response_data, f, indent=2)
        
        response_data["cleaned_file_url"] = f"/download/cleaned/{filename}"
        response_data["json_report_url"] = f"/download/report/{filename}"
        
        return response_data
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/download/cleaned/{filename}")
def download_cleaned(filename: str):
    file_path = os.path.join(CLEANED_DIR, f"cleaned_{filename}")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Cleaned file not found.")
    return FileResponse(path=file_path, filename=f"cleaned_{filename.split('_', 1)[-1]}", media_type='text/csv')

@app.get("/download/report/{filename}")
def download_report(filename: str):
    file_path = os.path.join(CLEANED_DIR, f"report_{filename}.json")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Report not found.")
    
    # Strip any potential .csv extension from the original filename to avoid file.csv.json
    base_name = filename.split('_', 1)[-1]
    if base_name.endswith('.csv'):
        base_name = base_name.removesuffix('.csv')
        
    return FileResponse(path=file_path, filename=f"report_{base_name}.json", media_type='application/json')

if __name__ == "__main__":
    import uvicorn  # type: ignore
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
