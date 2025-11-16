from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from werkzeug.utils import secure_filename
import json
from datetime import datetime
from food_detector import FoodDetector
from calorie_estimator import CalorieEstimator

app = Flask(__name__)
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# Create uploads directory if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize services
food_detector = FoodDetector()
calorie_estimator = CalorieEstimator()

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'Food Calorie Estimator API'})

@app.route('/api/analyze', methods=['POST'])
def analyze_food():
    """Analyze uploaded food image and return detection + calorie estimates"""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image file provided'}), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Save uploaded file
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{timestamp}_{filename}"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)
        
        # Detect food items
        detections = food_detector.detect(filepath)
        
        # Estimate calories for each detected food
        results = []
        total_calories = 0
        
        for detection in detections:
            food_name = detection['food_name']
            confidence = detection['confidence']
            bbox = detection['bbox']
            portion_size = detection.get('portion_size', 'medium')
            
            # Estimate calories
            calorie_data = calorie_estimator.estimate_calories(
                food_name=food_name,
                portion_size=portion_size,
                bbox=bbox
            )
            
            results.append({
                'food_name': food_name,
                'confidence': float(confidence),
                'calories': calorie_data['calories'],
                'portion_size': portion_size,
                'nutrition': calorie_data['nutrition'],
                'bbox': bbox
            })
            
            total_calories += calorie_data['calories']
        
        # Clean up uploaded file
        os.remove(filepath)
        
        return jsonify({
            'success': True,
            'detections': results,
            'total_calories': total_calories,
            'timestamp': datetime.now().isoformat()
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/track', methods=['POST'])
def track_meal():
    """Save a meal to daily tracking"""
    try:
        data = request.json
        meal_data = {
            'timestamp': data.get('timestamp', datetime.now().isoformat()),
            'foods': data.get('foods', []),
            'total_calories': data.get('total_calories', 0),
            'meal_type': data.get('meal_type', 'other')
        }
        
        # In production, save to database
        # For now, save to JSON file
        tracking_file = 'data/daily_tracking.json'
        os.makedirs('data', exist_ok=True)
        
        if os.path.exists(tracking_file):
            with open(tracking_file, 'r') as f:
                tracking_data = json.load(f)
        else:
            tracking_data = {'meals': []}
        
        tracking_data['meals'].append(meal_data)
        
        with open(tracking_file, 'w') as f:
            json.dump(tracking_data, f, indent=2)
        
        return jsonify({'success': True, 'message': 'Meal tracked successfully'})
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard_data():
    """Get daily nutrition dashboard data"""
    try:
        date = request.args.get('date', datetime.now().strftime('%Y-%m-%d'))
        
        tracking_file = 'data/daily_tracking.json'
        if not os.path.exists(tracking_file):
            return jsonify({
                'date': date,
                'total_calories': 0,
                'meals': [],
                'nutrition_summary': {
                    'calories': 0,
                    'protein': 0,
                    'carbs': 0,
                    'fat': 0,
                    'fiber': 0
                }
            })
        
        with open(tracking_file, 'r') as f:
            tracking_data = json.load(f)
        
        # Filter meals for the requested date
        date_meals = [
            meal for meal in tracking_data['meals']
            if meal['timestamp'].startswith(date)
        ]
        
        # Calculate nutrition summary
        nutrition_summary = {
            'calories': 0,
            'protein': 0,
            'carbs': 0,
            'fat': 0,
            'fiber': 0
        }
        
        for meal in date_meals:
            nutrition_summary['calories'] += meal.get('total_calories', 0)
            for food in meal.get('foods', []):
                nutrition = food.get('nutrition', {})
                nutrition_summary['protein'] += nutrition.get('protein', 0)
                nutrition_summary['carbs'] += nutrition.get('carbs', 0)
                nutrition_summary['fat'] += nutrition.get('fat', 0)
                nutrition_summary['fiber'] += nutrition.get('fiber', 0)
        
        return jsonify({
            'date': date,
            'total_calories': nutrition_summary['calories'],
            'meals': date_meals,
            'nutrition_summary': nutrition_summary
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting Food Calorie Estimator API...")
    print("Model initialization may take a moment...")
    app.run(debug=True, host='0.0.0.0', port=5000)

