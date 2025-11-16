import json
import os
import requests
from typing import Dict, Optional

class CalorieEstimator:
    """Estimate calories and nutrition for detected food items"""
    
    def __init__(self):
        """Initialize with nutrition database"""
        self.nutrition_db = self._load_nutrition_database()
        self.portion_multipliers = {
            'small': 0.75,
            'medium': 1.0,
            'large': 1.5
        }
    
    def _load_nutrition_database(self):
        """Load nutrition database from JSON file"""
        db_path = 'data/nutrition_database.json'
        
        # If database doesn't exist, create a basic one
        if not os.path.exists(db_path):
            os.makedirs('data', exist_ok=True)
            basic_db = self._create_basic_database()
            with open(db_path, 'w') as f:
                json.dump(basic_db, f, indent=2)
            return basic_db
        
        try:
            with open(db_path, 'r') as f:
                return json.load(f)
        except Exception:
            # If file exists but can't be read, create new one
            basic_db = self._create_basic_database()
            with open(db_path, 'w') as f:
                json.dump(basic_db, f, indent=2)
            return basic_db
    
    def _create_basic_database(self):
        """Create a basic nutrition database with common foods"""
        return {
            'apple': {
                'calories_per_100g': 52,
                'protein': 0.3,
                'carbs': 14,
                'fat': 0.2,
                'fiber': 2.4,
                'typical_portion_g': 150
            },
            'banana': {
                'calories_per_100g': 89,
                'protein': 1.1,
                'carbs': 23,
                'fat': 0.3,
                'fiber': 2.6,
                'typical_portion_g': 120
            },
            'orange': {
                'calories_per_100g': 47,
                'protein': 0.9,
                'carbs': 12,
                'fat': 0.1,
                'fiber': 2.4,
                'typical_portion_g': 130
            },
            'pizza': {
                'calories_per_100g': 266,
                'protein': 11,
                'carbs': 33,
                'fat': 10,
                'fiber': 2.3,
                'typical_portion_g': 100
            },
            'burger': {
                'calories_per_100g': 295,
                'protein': 17,
                'carbs': 30,
                'fat': 12,
                'fiber': 2,
                'typical_portion_g': 150
            },
            'chicken': {
                'calories_per_100g': 165,
                'protein': 31,
                'carbs': 0,
                'fat': 3.6,
                'fiber': 0,
                'typical_portion_g': 100
            },
            'rice': {
                'calories_per_100g': 130,
                'protein': 2.7,
                'carbs': 28,
                'fat': 0.3,
                'fiber': 0.4,
                'typical_portion_g': 150
            },
            'pasta': {
                'calories_per_100g': 131,
                'protein': 5,
                'carbs': 25,
                'fat': 1.1,
                'fiber': 1.8,
                'typical_portion_g': 150
            },
            'salad': {
                'calories_per_100g': 20,
                'protein': 1,
                'carbs': 3,
                'fat': 0.2,
                'fiber': 1.5,
                'typical_portion_g': 150
            },
            'egg': {
                'calories_per_100g': 155,
                'protein': 13,
                'carbs': 1.1,
                'fat': 11,
                'fiber': 0,
                'typical_portion_g': 50
            },
            'bread': {
                'calories_per_100g': 265,
                'protein': 9,
                'carbs': 49,
                'fat': 3.2,
                'fiber': 2.7,
                'typical_portion_g': 30
            },
            'cake': {
                'calories_per_100g': 367,
                'protein': 5.1,
                'carbs': 52,
                'fat': 15,
                'fiber': 1.5,
                'typical_portion_g': 80
            },
            'sandwich': {
                'calories_per_100g': 250,
                'protein': 10,
                'carbs': 33,
                'fat': 8,
                'fiber': 2.5,
                'typical_portion_g': 150
            },
            'fish': {
                'calories_per_100g': 206,
                'protein': 22,
                'carbs': 0,
                'fat': 12,
                'fiber': 0,
                'typical_portion_g': 100
            },
            'steak': {
                'calories_per_100g': 271,
                'protein': 25,
                'carbs': 0,
                'fat': 19,
                'fiber': 0,
                'typical_portion_g': 150
            }
        }
    
    def _find_food_match(self, food_name: str) -> Optional[str]:
        """Find matching food in database using fuzzy matching"""
        food_name_lower = food_name.lower().strip()
        
        # Direct match
        if food_name_lower in self.nutrition_db:
            return food_name_lower
        
        # Partial match
        for db_food in self.nutrition_db.keys():
            if food_name_lower in db_food or db_food in food_name_lower:
                return db_food
        
        # Try matching first word
        first_word = food_name_lower.split('_')[0]
        for db_food in self.nutrition_db.keys():
            if first_word in db_food:
                return db_food
        
        return None
    
    def estimate_calories(self, food_name: str, portion_size: str = 'medium', 
                         bbox: Optional[Dict] = None) -> Dict:
        """
        Estimate calories and nutrition for a detected food item
        
        Args:
            food_name: Name of the detected food
            portion_size: Size estimate ('small', 'medium', 'large')
            bbox: Bounding box information (optional, for size-based adjustment)
            
        Returns:
            Dictionary with calories and nutrition information
        """
        # Find matching food in database
        matched_food = self._find_food_match(food_name)
        
        if not matched_food:
            # Default values for unknown foods
            return {
                'calories': 200,  # Estimate
                'nutrition': {
                    'protein': 10,
                    'carbs': 25,
                    'fat': 8,
                    'fiber': 2
                },
                'food_name': food_name,
                'matched': False
            }
        
        # Get base nutrition data
        base_nutrition = self.nutrition_db[matched_food]
        typical_portion_g = base_nutrition.get('typical_portion_g', 100)
        
        # Apply portion size multiplier
        multiplier = self.portion_multipliers.get(portion_size, 1.0)
        
        # Adjust based on bbox area if available
        if bbox and 'area_ratio' in bbox:
            area_ratio = bbox['area_ratio']
            # Further adjust multiplier based on area
            if area_ratio > 0.3:
                multiplier *= 1.3
            elif area_ratio < 0.05:
                multiplier *= 0.7
        
        # Calculate actual portion size in grams
        actual_portion_g = typical_portion_g * multiplier
        
        # Calculate calories and macronutrients
        calories = int((base_nutrition['calories_per_100g'] / 100) * actual_portion_g)
        
        nutrition = {
            'protein': round((base_nutrition['protein'] / 100) * actual_portion_g, 1),
            'carbs': round((base_nutrition['carbs'] / 100) * actual_portion_g, 1),
            'fat': round((base_nutrition['fat'] / 100) * actual_portion_g, 1),
            'fiber': round((base_nutrition['fiber'] / 100) * actual_portion_g, 1)
        }
        
        return {
            'calories': calories,
            'nutrition': nutrition,
            'food_name': matched_food,
            'portion_size_g': int(actual_portion_g),
            'matched': True
        }

