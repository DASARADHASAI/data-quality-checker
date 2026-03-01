# Data Quality Checker

An AI-powered full-stack web application designed to automatically audit and clean tabular data files (CSV).

## Features
- **Frontend**: Built with React (Vite) and TailwindCSS. Features a modern dark theme and responsive dashboard with Lucide React icons and Recharts data visualizations.
- **Backend**: Built with Python, FastAPI, Pandas, and Scikit-Learn.
- **Metrics Evaluated**:
    - Missing Values
    - Duplicate Rows
    - Outliers (Interquartile Range Method)
    - Data Anomalies (Isolation Forest AI Model)
- **Quality Score**: Real-time Data Quality Score calculated on a 0-100 scale.
- **Auto-Cleaning**: The backend automatically applies intelligent cleaning strategies like IQR capping and deduplication to generate an improved score and side-by-side comparison charts.

## Setup Instructions

### 1. Backend Setup
Ensure you have Python 3.9+ installed.
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
The FastAPI backend will start on `http://localhost:8000`.

### 2. Frontend Setup
Ensure you have Node.js 18+ installed.
```bash
cd frontend
npm install
npm run dev
```
The React frontend will start on `http://localhost:5173`.

## Architecture Note
- The application uses a local **SQLite database** (`data/quality_results.db`) to track historically executed analyses and generate comparison reports.
- An example messy dataset is provided in `data/example_dataset.csv` holding test data (missing fields, duplicates, and salary outliers like 1,000,000).

---
Developed as a complete modern hackathon-ready template.
