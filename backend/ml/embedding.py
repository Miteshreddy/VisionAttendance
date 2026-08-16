"""
Face embedding generation service.
Converts face images into embedding vectors for comparison.
"""

import numpy as np
from deepface import DeepFace
import logging
import json

logger = logging.getLogger(__name__)


class EmbeddingGenerator:
    """Generates face embeddings from face images."""
    
    def __init__(self, model_name='Facenet512'):
        """
        Initialize embedding generator.
        
        Args:
            model_name: DeepFace model ('Facenet512', 'VGGFace2', etc.)
        """
        self.model_name = model_name
    
    def generate_embedding(self, face_image):
        """
        Generate embedding for a face image.
        
        Args:
            face_image: numpy array of face (224x224 or appropriate size)
        
        Returns:
            numpy array: Embedding vector
        
        Raises:
            ValueError: If embedding generation fails
        """
        try:
            # Generate embedding using DeepFace
            embedding_objs = DeepFace.represent(
                face_image,
                model_name=self.model_name,
                enforce_detection=False,
                align=False
            )
            
            if embedding_objs:
                embedding = embedding_objs[0]['embedding']
                return np.array(embedding)
            else:
                raise ValueError("No embedding generated")
        
        except Exception as e:
            logger.error(f"Embedding generation error: {e}")
            raise ValueError(f"Failed to generate embedding: {str(e)}")
    
    def embedding_to_json(self, embedding):
        """
        Convert embedding numpy array to JSON string.
        
        Args:
            embedding: numpy array
        
        Returns:
            JSON string
        """
        try:
            if isinstance(embedding, np.ndarray):
                embedding = embedding.tolist()
            return json.dumps(embedding)
        except Exception as e:
            logger.error(f"Embedding serialization error: {e}")
            raise
    
    def json_to_embedding(self, json_str):
        """
        Convert JSON string back to embedding numpy array.
        
        Args:
            json_str: JSON string
        
        Returns:
            numpy array
        """
        try:
            data = json.loads(json_str)
            return np.array(data)
        except Exception as e:
            logger.error(f"Embedding deserialization error: {e}")
            raise
