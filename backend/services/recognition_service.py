"""
Recognition service - handles face registration and identification.
"""

from database.models import db, User, Face
from ml.resolver import FaceRecognitionResolver
from services.user_service import UserService
from ml.embedding import EmbeddingGenerator
import logging
import cv2
import os

logger = logging.getLogger(__name__)


class RecognitionService:
    """Manages face recognition operations."""
    
    def __init__(self, config=None):
        """Initialize recognition service."""
        self.config = config
        self.resolver = FaceRecognitionResolver(config)
        self.user_service = UserService(config)
        self.embedding_generator = EmbeddingGenerator()
    
    def register_user_face(self, user_id, image_path):
        """
        Register a user's face from an image.
        
        Args:
            user_id: User ID to register face for
            image_path: Path to image file
        
        Returns:
            Tuple (face: Face, error: str or None)
        """
        try:
            user = User.query.get(user_id)
            if not user:
                return None, "User not found"
            
            # Extract face and generate embedding
            embedding, face_data, error = self.resolver.extract_and_embed_face(image_path)
            
            if error:
                return None, error
            
            # Convert embedding to JSON
            embedding_json = self.embedding_generator.embedding_to_json(embedding)
            
            # Update user with embedding
            user, err = self.user_service.set_user_face_embedding(
                user_id, 
                embedding_json,
                image_path
            )
            
            if err:
                return None, err
            
            # Create Face record
            face = Face(
                user_id=user_id,
                embedding=embedding_json,
                source_image=image_path,
                is_primary=True
            )
            
            db.session.add(face)
            db.session.commit()
            
            logger.info(f"Registered face for user {user_id}")
            return face, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error registering face: {e}")
            return None, f"Error: {str(e)}"
    
    def register_user_face_from_array(self, user_id, image_array):
        """
        Register user face from numpy array.
        
        Args:
            user_id: User ID
            image_array: numpy array of image
        
        Returns:
            Tuple (face: Face, error: str or None)
        """
        try:
            # Extract and embed
            embedding, face_data, error = self.resolver.extract_and_embed_face(image_array)
            
            if error:
                return None, error
            
            # Convert embedding to JSON
            embedding_json = self.embedding_generator.embedding_to_json(embedding)
            
            # Update user
            user, err = self.user_service.set_user_face_embedding(user_id, embedding_json)
            
            if err:
                return None, err
            
            # Create Face record
            face = Face(
                user_id=user_id,
                embedding=embedding_json,
                is_primary=True
            )
            
            db.session.add(face)
            db.session.commit()
            
            logger.info(f"Registered face for user {user_id}")
            return face, None
        
        except Exception as e:
            db.session.rollback()
            logger.error(f"Error registering face: {e}")
            return None, f"Error: {str(e)}"
    
    def recognize_face(self, image_path):
        """
        Recognize a face and return matching user.
        
        Args:
            image_path: Path to image file
        
        Returns:
            Tuple (user: User, confidence: float, error: str or None)
        """
        try:
            # Get all active users with registered faces
            users = User.query.filter_by(is_active=True).filter(
                User.face_embedding.isnot(None)
            ).all()
            
            if not users:
                return None, 0.0, "No registered users available"
            
            # Recognize using resolver
            user, confidence, message = self.resolver.recognize_identity(image_path, users)
            
            return user, confidence, message
        
        except Exception as e:
            logger.error(f"Error recognizing face: {e}")
            return None, 0.0, f"Error: {str(e)}"
    
    def recognize_face_from_array(self, image_array):
        """
        Recognize face from numpy array.
        
        Args:
            image_array: numpy array of image
        
        Returns:
            Tuple (user: User, confidence: float, message: str)
        """
        try:
            users = User.query.filter_by(is_active=True).filter(
                User.face_embedding.isnot(None)
            ).all()
            
            if not users:
                return None, 0.0, "No registered users available"
            
            user, confidence, message = self.resolver.recognize_identity(image_array, users)
            
            return user, confidence, message
        
        except Exception as e:
            logger.error(f"Error recognizing face: {e}")
            return None, 0.0, f"Error: {str(e)}"
