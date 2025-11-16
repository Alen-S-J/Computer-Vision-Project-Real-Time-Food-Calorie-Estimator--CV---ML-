# Setup Instructions

## Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher and npm
- pip (Python package manager)

## Backend Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Create necessary directories:**
   ```bash
   mkdir -p backend/uploads
   mkdir -p data
   ```

3. **Start the Flask server:**
   ```bash
   cd backend
   python app.py
   ```
   
   The server will start on `http://localhost:5000`
   
   Note: On first run, YOLOv8 will download model weights automatically (~6MB).

## Frontend Setup

1. **Install Node dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```
   
   The app will open in your browser at `http://localhost:3000`

## Usage

1. Open the web app in your browser (should auto-open after `npm start`)
2. Click "Use Camera" or "Upload Photo" to capture/upload a food image
3. The app will analyze the image and show detected foods with calorie estimates
4. Select a meal type and save to your daily log
5. View your nutrition dashboard by clicking the "Dashboard" tab

## Model Training (Optional - For Production)

To improve food detection accuracy:

1. **Collect or download food datasets:**
   - Food-101: https://www.kaggle.com/datasets/dansbecker/food101
   - UEC Food256: http://foodcam.mobi/dataset256.html

2. **Fine-tune YOLOv8 on your food dataset:**
   ```python
   from ultralytics import YOLO
   
   # Load pre-trained YOLOv8 model
   model = YOLO('yolov8n.pt')
   
   # Train on your food dataset
   model.train(data='path/to/food_dataset.yaml', epochs=100, imgsz=640)
   
   # Export trained model
   model.export(format='onnx')
   ```

3. **Update `food_detector.py` to use your trained model:**
   ```python
   food_detector = FoodDetector(model_path='path/to/your/food_model.pt')
   ```

## Nutrition Database

The nutrition database is stored in `data/nutrition_database.json`. You can:

- Add more foods manually
- Integrate with Nutritionix API
- Use USDA FoodData Central API
- Import from CSV datasets

## Troubleshooting

### Backend Issues

- **Model download fails**: Check internet connection. Model weights are downloaded on first run.
- **Import errors**: Make sure all dependencies are installed with `pip install -r requirements.txt`
- **Port already in use**: Change port in `backend/app.py` from `5000` to another port (e.g., `5001`)

### Frontend Issues

- **npm install fails**: Try deleting `node_modules` and `package-lock.json`, then run `npm install` again
- **API connection fails**: Make sure backend is running on `http://localhost:5000`
- **Camera not working**: Check browser permissions and use HTTPS for camera access (required by browsers)

### Performance Tips

- Use smaller YOLOv8 model variant (yolov8n.pt) for faster inference
- Optimize images before upload (resize to max 1024x1024)
- Consider using ONNX runtime for faster inference in production

