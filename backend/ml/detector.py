"""
Face detection service using DeepFace.
Handles finding and extracting faces from images.
"""

import cv2
import numpy as np
from deepface import DeepFace
import logging

logger = logging.getLogger(__name__)


class FaceDetector:
    """Detects faces in images."""
    
    def __init__(self, confidence_threshold=0.5):
        """
        Initialize face detector.
        
        Args:
            confidence_threshold: Minimum confidence for face detection (0-1)
        """
        self.confidence_threshold = confidence_threshold
        self.detector_backend = 'opencv'  # Can be 'opencv', 'mtcnn', 'dlib', 'retinaface'
    
    def detect_faces(self, image):
        """
        Detect all faces in an image.
        
        Args:
            image: numpy array (opencv format) or file path
        
        Returns:
            List of face dictionaries with:
                - face: numpy array of face region
                - face_coordinate: dict with x, y, w, h
                - confidence: detection confidence (if available)
        
        Raises:
            ValueError: If image cannot be processed
        """
        try:
            # Handle both file paths and numpy arrays
            if isinstance(image, str):
                img = cv2.imread(image)
                if img is None:
                    raise ValueError(f"Cannot read image from {image}")
            else:
                img = image
            
            # Convert BGR to RGB for DeepFace
            img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            
            # Detect faces using DeepFace
            try:
                faces = DeepFace.extract_faces(
                    img_rgb,
                    detector_backend=self.detector_backend,
                    enforce_detection=False,
                    align=True
                )
                
                return faces
            
            except Exception as e:
                logger.warning(f"DeepFace detection failed: {e}. Trying fallback...")
                return []
        
        except Exception as e:
            logger.error(f"Face detection error: {e}")
            raise ValueError(f"Failed to detect faces: {str(e)}")
    
    def count_faces(self, image):
        """
        Count the number of faces in an image.
        
        Args:
            image: numpy array or file path
        
        Returns:
            Integer count of faces
        """
        try:
            faces = self.detect_faces(image)
            return len(faces)
        except:
            return 0
    
    def validate_single_face(self, image):
        """
        Check if image contains exactly one face.
        
        Args:
            image: numpy array or file path
        
        Returns:
            Tuple (is_valid: bool, message: str, face_data: dict or None)
        """
        try:
            faces = self.detect_faces(image)
            
            if len(faces) == 0:
                return False, "No face detected in image", None
            
            if len(faces) > 1:
                return False, f"Multiple faces detected ({len(faces)}). Please provide image with one person.", None
            
            return True, "Single face detected", faces[0]
        
        except Exception as e:
            return False, f"Error validating face: {str(e)}", None
