import cv2
import numpy as np
from ultralytics import YOLO
import os

class FoodDetector:
    """Food detection using YOLOv8 model"""
    
    def __init__(self, model_path=None):
        """
        Initialize the food detector with YOLOv8 model.
        For production, use a fine-tuned food detection model.
        """
        self.model = None
        self.model_path = model_path
        
        # Food class mapping (example - would be specific to trained model)
        # For now, using a generic approach
        self.food_classes = {
            'apple', 'banana', 'orange', 'strawberry', 'grape',
            'pizza', 'burger', 'sandwich', 'hot_dog', 'donut',
            'cake', 'cookie', 'bread', 'bagel', 'muffin',
            'chicken', 'steak', 'fish', 'pork', 'beef',
            'rice', 'pasta', 'noodles', 'soup', 'salad',
            'egg', 'cheese', 'milk', 'yogurt', 'ice_cream'
        }
        
        self._load_model()
    
    def _load_model(self):
        """Load YOLOv8 model"""
        try:
            # Try to load custom food detection model if available
            if self.model_path and os.path.exists(self.model_path):
                self.model = YOLO(self.model_path)
                print(f"Loaded custom model from {self.model_path}")
            else:
                # Use pre-trained YOLOv8 for general object detection
                # In production, this should be fine-tuned on food datasets
                self.model = YOLO('yolov8n.pt')  # nano model for speed
                print("Loaded YOLOv8 base model (consider fine-tuning for food detection)")
        except Exception as e:
            print(f"Error loading model: {e}")
            self.model = None
    
    def detect(self, image_path):
        """
        Detect food items in an image
        
        Args:
            image_path: Path to the image file
            
        Returns:
            List of detections with food_name, confidence, bbox, and portion_size
        """
        if self.model is None:
            return []
        
        try:
            # Run inference
            results = self.model(image_path, conf=0.25)
            
            detections = []
            
            for result in results:
                boxes = result.boxes
                for box in boxes:
                    # Get bounding box coordinates
                    x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                    
                    # Get class name and confidence
                    class_id = int(box.cls[0])
                    confidence = float(box.conf[0])
                    class_name = self.model.names[class_id] if hasattr(self.model, 'names') else f"class_{class_id}"
                    
                    # Filter for food-related objects
                    # In production, use a trained food detection model
                    # For now, accept all detections above threshold
                    if confidence > 0.3:
                        # Estimate portion size based on bounding box size
                        img = cv2.imread(image_path)
                        img_height, img_width = img.shape[:2]
                        
                        bbox_width = x2 - x1
                        bbox_height = y2 - y1
                        bbox_area = bbox_width * bbox_height
                        img_area = img_width * img_height
                        area_ratio = bbox_area / img_area
                        
                        # Classify portion size
                        if area_ratio > 0.3:
                            portion_size = 'large'
                        elif area_ratio > 0.1:
                            portion_size = 'medium'
                        else:
                            portion_size = 'small'
                        
                        detections.append({
                            'food_name': class_name.lower().replace(' ', '_'),
                            'confidence': confidence,
                            'bbox': {
                                'x1': float(x1),
                                'y1': float(y1),
                                'x2': float(x2),
                                'y2': float(y2),
                                'width': float(bbox_width),
                                'height': float(bbox_height),
                                'area_ratio': float(area_ratio)
                            },
                            'portion_size': portion_size
                        })
            
            return detections
        
        except Exception as e:
            print(f"Error during detection: {e}")
            return []
    
    def estimate_portion_size(self, bbox, image_dimensions):
        """
        Estimate portion size based on bounding box relative to image size
        
        Args:
            bbox: Bounding box coordinates
            image_dimensions: (width, height) of the image
            
        Returns:
            Portion size estimate ('small', 'medium', 'large')
        """
        img_width, img_height = image_dimensions
        bbox_area = bbox['width'] * bbox['height']
        img_area = img_width * img_height
        
        area_ratio = bbox_area / img_area
        
        if area_ratio > 0.3:
            return 'large'
        elif area_ratio > 0.1:
            return 'medium'
        else:
            return 'small'

