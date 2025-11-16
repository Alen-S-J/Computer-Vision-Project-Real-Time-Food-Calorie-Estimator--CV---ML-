import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardData {
  date: string;
  total_calories: number;
  meals: any[];
  nutrition_summary: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
}

const Dashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedDate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/dashboard?date=${selectedDate}`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set empty data if API fails
      setDashboardData({
        date: selectedDate,
        total_calories: 0,
        meals: [],
        nutrition_summary: {
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0,
          fiber: 0,
        },
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard data...</p>
      </div>
    );
  }

  if (!dashboardData) {
    return <div className="dashboard-error">No data available</div>;
  }

  const { nutrition_summary, meals } = dashboardData;

  // Macronutrient distribution chart
  const macronutrientData = {
    labels: ['Protein', 'Carbs', 'Fat'],
    datasets: [
      {
        data: [
          nutrition_summary.protein * 4, // Protein calories
          nutrition_summary.carbs * 4,   // Carbs calories
          nutrition_summary.fat * 9,     // Fat calories
        ],
        backgroundColor: ['#000000', '#333333', '#666666'],
        borderColor: '#000000',
        borderWidth: 1,
      },
    ],
  };

  // Meal type distribution
  const mealTypeData = {
    labels: ['Breakfast', 'Lunch', 'Dinner', 'Snack', 'Other'],
    datasets: [
      {
        label: 'Calories',
        data: [
          meals.filter(m => m.meal_type === 'breakfast').reduce((sum, m) => sum + m.total_calories, 0),
          meals.filter(m => m.meal_type === 'lunch').reduce((sum, m) => sum + m.total_calories, 0),
          meals.filter(m => m.meal_type === 'dinner').reduce((sum, m) => sum + m.total_calories, 0),
          meals.filter(m => m.meal_type === 'snack').reduce((sum, m) => sum + m.total_calories, 0),
          meals.filter(m => m.meal_type === 'other').reduce((sum, m) => sum + m.total_calories, 0),
        ],
        backgroundColor: '#000000',
        borderColor: '#000000',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#000000',
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#000000' },
        grid: { color: 'rgba(0,0,0,0.1)' },
      },
      y: {
        ticks: { color: '#000000' },
        grid: { color: 'rgba(0,0,0,0.1)' },
      },
    },
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Daily Nutrition Dashboard</h2>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="date-picker"
        />
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Calories</h3>
          <p className="stat-value">{nutrition_summary.calories}</p>
        </div>
        <div className="stat-card">
          <h3>Protein</h3>
          <p className="stat-value">{nutrition_summary.protein.toFixed(1)}g</p>
        </div>
        <div className="stat-card">
          <h3>Carbs</h3>
          <p className="stat-value">{nutrition_summary.carbs.toFixed(1)}g</p>
        </div>
        <div className="stat-card">
          <h3>Fat</h3>
          <p className="stat-value">{nutrition_summary.fat.toFixed(1)}g</p>
        </div>
      </div>

      <div className="dashboard-charts">
        <div className="chart-container">
          <h3>Macronutrient Distribution</h3>
          <div className="chart-wrapper">
            <Doughnut data={macronutrientData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-container">
          <h3>Calories by Meal Type</h3>
          <div className="chart-wrapper">
            <Bar data={mealTypeData} options={chartOptions} />
          </div>
        </div>
      </div>

      <div className="meals-list">
        <h3>Meals for {format(parseISO(`${selectedDate}T00:00:00`), 'MMMM d, yyyy')}</h3>
        {meals.length === 0 ? (
          <p className="no-meals">No meals recorded for this date.</p>
        ) : (
          meals.map((meal, index) => (
            <div key={index} className="meal-card">
              <div className="meal-header">
                <span className="meal-type">{meal.meal_type.toUpperCase()}</span>
                <span className="meal-time">
                  {format(parseISO(meal.timestamp), 'h:mm a')}
                </span>
              </div>
              <div className="meal-foods">
                {meal.foods.map((food: any, foodIndex: number) => (
                  <div key={foodIndex} className="meal-food-item">
                    <span className="food-name">{food.food_name.replace(/_/g, ' ')}</span>
                    <span className="food-calories">{food.calories} kcal</span>
                  </div>
                ))}
              </div>
              <div className="meal-total">
                Total: {meal.total_calories} calories
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;

