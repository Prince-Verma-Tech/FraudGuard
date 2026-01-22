# 🛡️ AI-Powered Real-Time Fraud Detection System

A high-performance, full-stack fraud detection monitoring platform featuring a machine learning backend (FastAPI), a real-time React dashboard, and a unified execution runner.

## 🚀 Features

- **Real-time Anomaly Detection**: Uses an Isolation Forest model (scikit-learn) to score transactions in milliseconds.
- **Interactive Dashboard**: Modern, glassmorphism-styled React UI for monitoring transaction streams and risk distribution.
- **Unified Runner**: Single script (`start_project.py`) to launch all services simultaneously.
- **Robust Backend**: FastAPI with PostgreSQL storage and Redis caching support.
- **Pure CSS Styling**: Custom-built, lightweight styling engine (no Tailwind dependency) ensuring broad compatibility.

## 🛠️ Tech Stack

- **Backend**: Python 3.9+, FastAPI, Scikit-learn, Pandas, PostgreSQL, Redis
- **Frontend**: React 18, Recharts, Framer Motion, Lucide React, Pure CSS
- **DevOps**: Docker (optional), Windows/Linux compatible runner

## 📋 Prerequisites

- **Python 3.8+**
- **Node.js v16+** & **npm**
- **PostgreSQL Database**
- **Redis** (Optional, but recommended for production)

## ⚡ Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/Prince-Verma-Tech/FraudGuard.git
cd FraudGuard
```

### 2. Database Setup

Ensure your PostgreSQL service is running and create a database:

```sql
CREATE DATABASE fraud_detection;
```

Update the `.env` file in `backend/` or `AI-Powered-Real-Time-Fraud-Detection-System-main/` with your credentials:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/fraud_detection
```

### 3. Installation

**Backend:**
```bash
cd backend
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### 4. Running the System (Recommended)

We provide a unified runner script to start both backend and frontend servers with graceful shutdown support.

**From the root directory:**
```bash
python start_project.py
```

This will launch:
- Backend API at `http://localhost:8000`
- Frontend Dashboard at `http://localhost:3000`

### 5. Manual Start (Alternative)

If you prefer running services separately:

**Backend:**
```bash
cd backend
python run.py
# OR
uvicorn app.main:app --reload
```

**Frontend:**
```bash
cd frontend
npm start
```

## 🖥️ Usage

1.  **Dashboard**: Navigate to [http://localhost:3000](http://localhost:3000) to view the live dashboard.
2.  **Transaction Scoring**: Use the "Manual Analysis" form to test specific transaction parameters against the ML model.
3.  **API Documentation**: Access the interactive Swagger UI at [http://localhost:8000/docs](http://localhost:8000/docs).

## 📄 Project Structure

```
├── backend/
│   ├── app/                # FastAPI application & logic
│   ├── models/             # Trained ML models (.pkl)
│   ├── main.py             # App entry point
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── src/                # React source code
│   │   ├── components/     # UI Components (StatCard, Sidebar)
│   │   └── index.css       # Global Pure CSS styles
│   └── package.json        # Node dependencies
├── start_project.py        # Unified startup script
└── README.md               # Documentation
```

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

## 📞 Contact

For questions or collaboration, please contact [Prince-Verma-Tech](https://github.com/Prince-Verma-Tech).
