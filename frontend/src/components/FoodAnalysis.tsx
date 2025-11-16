import React, { useState } from 'react';
import './FoodAnalysis.css';

type Detection = {
  food_name: string;
  confidence: number;
  calories: number;
  portion_size: string;
  nutrition: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  bbox: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
};

type AnalysisResult = {
  success: boolean;
  detections: Detection[];
  total_calories: number;
  timestamp: string;
};

interface FoodAnalysisProps {
  result: AnalysisResult;
  onSaveMeal: (mealType: string) => void;
}

const FoodAnalysis: React.FC<FoodAnalysisProps> = ({ result, onSaveMeal }) => {
  const [selectedMealType, setSelectedMealType] = useState('other');

  const formatFoodName = (name: string) => {
    return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const totalNutrition = result.detections.reduce(
    (acc, det) => ({
      protein: acc.protein + det.nutrition.protein,
      carbs: acc.carbs + det.nutrition.carbs,
      fat: acc.fat + det.nutrition.fat,
      fiber: acc.fiber + det.nutrition.fiber,
    }),
    { protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );

  return (
    <div className="food-analysis">
      <h2>Analysis Results</h2>

      <div className="summary-card">
        <div className="summary-header">
          <h3>Total Calories</h3>
          <span className="calorie-count">{result.total_calories}</span>
        </div>
        <div className="nutrition-breakdown">
          <div className="nutrition-item">
            <span className="label">Protein</span>
            <span className="value">{totalNutrition.protein.toFixed(1)}g</span>
          </div>
          <div className="nutrition-item">
            <span className="label">Carbs</span>
            <span className="value">{totalNutrition.carbs.toFixed(1)}g</span>
          </div>
          <div className="nutrition-item">
            <span className="label">Fat</span>
            <span className="value">{totalNutrition.fat.toFixed(1)}g</span>
          </div>
          <div className="nutrition-item">
            <span className="label">Fiber</span>
            <span className="value">{totalNutrition.fiber.toFixed(1)}g</span>
          </div>
        </div>
      </div>

      <div className="detections-list">
        <h3>Detected Foods</h3>
        {result.detections.map((detection, index) => (
          <div key={index} className="detection-card">
            <div className="detection-header">
              <h4>{formatFoodName(detection.food_name)}</h4>
              <span className="confidence">
                {(detection.confidence * 100).toFixed(0)}% confidence
              </span>
            </div>
            <div className="detection-details">
              <div className="detail-row">
                <span>Calories: {detection.calories} kcal</span>
                <span>Portion: {detection.portion_size}</span>
              </div>
              <div className="nutrition-mini">
                P: {detection.nutrition.protein.toFixed(1)}g | 
                C: {detection.nutrition.carbs.toFixed(1)}g | 
                F: {detection.nutrition.fat.toFixed(1)}g
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="save-meal-section">
        <h3>Save to Daily Log</h3>
        <div className="meal-type-selector">
          <label>
            <input
              type="radio"
              value="breakfast"
              checked={selectedMealType === 'breakfast'}
              onChange={(e) => setSelectedMealType(e.target.value)}
            />
            Breakfast
          </label>
          <label>
            <input
              type="radio"
              value="lunch"
              checked={selectedMealType === 'lunch'}
              onChange={(e) => setSelectedMealType(e.target.value)}
            />
            Lunch
          </label>
          <label>
            <input
              type="radio"
              value="dinner"
              checked={selectedMealType === 'dinner'}
              onChange={(e) => setSelectedMealType(e.target.value)}
            />
            Dinner
          </label>
          <label>
            <input
              type="radio"
              value="snack"
              checked={selectedMealType === 'snack'}
              onChange={(e) => setSelectedMealType(e.target.value)}
            />
            Snack
          </label>
          <label>
            <input
              type="radio"
              value="other"
              checked={selectedMealType === 'other'}
              onChange={(e) => setSelectedMealType(e.target.value)}
            />
            Other
          </label>
        </div>
        <button
          onClick={() => onSaveMeal(selectedMealType)}
          className="save-btn"
        >
          💾 Save Meal
        </button>
      </div>
    </div>
  );
};

export default FoodAnalysis;

