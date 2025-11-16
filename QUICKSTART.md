# Quick Start Guide 🚀

Get up and running in 5 minutes!

## Step 1: Install Dependencies

### Backend (Terminal 1)
```bash
pip install -r requirements.txt
```

### Frontend (Terminal 2)
```bash
cd frontend
npm install
```

## Step 2: Start the Backend

In Terminal 1:
```bash
cd backend
python app.py
```

Wait for: `Running on http://0.0.0.0:5000`

## Step 3: Start the Frontend

In Terminal 2 (from frontend directory):
```bash
npm start
```

Your browser should automatically open to `http://localhost:3000`

## Step 4: Use the App

1. Click **"📷 Use Camera"** or **"📁 Upload Photo"**
2. Take/upload a photo of food
3. View detected foods and calorie estimates
4. Select meal type (Breakfast/Lunch/Dinner/Snack)
5. Click **"💾 Save Meal"**
6. Check the **Dashboard** tab to see your daily nutrition

## Tips

- **First run**: YOLOv8 model will download automatically (~6MB)
- **Camera**: Requires HTTPS in production. For local testing, use file upload
- **Model**: Currently uses generic YOLOv8. For better accuracy, fine-tune on food datasets
- **Nutrition DB**: Expand `data/nutrition_database.json` with more foods

## Troubleshooting

**Backend won't start?**
- Check Python version: `python --version` (need 3.8+)
- Install dependencies: `pip install -r requirements.txt`

**Frontend won't start?**
- Check Node version: `node --version` (need 14+)
- Delete `node_modules` and run `npm install` again

**No detections?**
- Try different images with clear food items
- The base YOLOv8 model detects general objects, not just food
- For production, use a fine-tuned food detection model

Enjoy tracking your calories! 🍎📊

