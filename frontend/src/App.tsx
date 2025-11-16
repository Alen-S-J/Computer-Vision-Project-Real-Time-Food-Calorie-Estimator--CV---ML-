import React, { useState } from 'react';
import './App.css';
import CameraCapture from './components/CameraCapture';
import FoodAnalysis from './components/FoodAnalysis';
import Dashboard from './components/Dashboard';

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

function App() {
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [activeTab, setActiveTab] = useState<'analyze' | 'dashboard'>('analyze');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleImageCapture = async (imageFile: File) => {
    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Analysis failed');
      }

      const data = await response.json();
      setAnalysisResult(data);
    } catch (error) {
      console.error('Error analyzing image:', error);
      alert('Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveMeal = async (mealType: string) => {
    if (!analysisResult) return;

    try {
      await fetch('http://localhost:5000/api/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          timestamp: new Date().toISOString(),
          foods: analysisResult.detections,
          total_calories: analysisResult.total_calories,
          meal_type: mealType,
        }),
      });

      alert('Meal saved successfully!');
      setAnalysisResult(null);
    } catch (error) {
      console.error('Error saving meal:', error);
      alert('Failed to save meal. Please try again.');
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🍎 Food Calorie Estimator</h1>
        <p>AI-Powered Nutrition Tracking</p>
      </header>

      <nav className="app-nav">
        <button
          className={activeTab === 'analyze' ? 'active' : ''}
          onClick={() => setActiveTab('analyze')}
        >
          📸 Analyze Food
        </button>
        <button
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
      </nav>

      <main className="app-main">
        {activeTab === 'analyze' && (
          <div className="analyze-container">
            <CameraCapture
              onImageCapture={handleImageCapture}
              isAnalyzing={isAnalyzing}
            />
            {analysisResult && (
              <FoodAnalysis
                result={analysisResult}
                onSaveMeal={handleSaveMeal}
              />
            )}
          </div>
        )}

        {activeTab === 'dashboard' && <Dashboard />}
      </main>
    </div>
  );
}

export default App;

