# Real-Time Food Calorie Estimator 🍎📊

A mobile-friendly web application that uses computer vision to identify food items from photos and estimate calories with portion detection.

## Features

- 🎯 Real-time food detection using YOLOv8
- 📏 Portion size estimation
- 🔢 Accurate calorie calculation
- 📱 Mobile-friendly responsive UI
- 📊 Daily nutrition tracking dashboard
- 📈 Meal history and statistics

## Tech Stack

- **Backend**: Flask (Python)
- **Frontend**: React + TypeScript
- **ML/CV**: YOLOv8, TensorFlow/PyTorch
- **Nutrition Data**: USDA SR Database, Nutritionix API

## Project Structure

```
shuttu/
├── backend/          # Flask API server
├── frontend/         # React web application
├── models/           # ML model files and inference code
├── data/             # Datasets and configuration files
└── requirements.txt  # Python dependencies
```

## Setup Instructions

### Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Download YOLOv8 model weights (will be done automatically on first run)

3. Start Flask server:
```bash
cd backend
python app.py
```

### Frontend Setup

1. Install Node dependencies:
```bash
cd frontend
npm install
```

2. Start development server:
```bash
npm start
```

## Usage

1. Open the web app in your browser
2. Take or upload a photo of your food
3. View detected food items and calorie estimates
4. Track your daily nutrition on the dashboard

## Development Plan

- [x] Project structure setup
- [ ] Food detection model integration
- [ ] Portion size detection
- [ ] Calorie estimation backend
- [ ] Mobile-friendly UI
- [ ] Daily tracking dashboard

## Future Enhancements

- Multi-food detection on single plate
- OCR for food packaging labels
- AR-based portion guidance

